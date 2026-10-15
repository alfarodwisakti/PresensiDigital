#!/usr/bin/env python3
"""Download attendance records from the PresensiDigital web app into Excel templates."""

from __future__ import annotations

import argparse
import calendar
import getpass
import json
import os
import re
import sys
import tempfile
import unicodedata
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Any

from openpyxl import load_workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import PatternFill
from openpyxl.worksheet.worksheet import Worksheet


ROOT_DIR = Path(__file__).resolve().parents[1]
DEFAULT_API_URL = (
    "https://script.google.com/macros/s/"
    "AKfycbwEycN4QC6J23vV6TUmw99FOSCA6sLmDRUmO_C0i2P54OB7hO48c09Zta4uGm0GsYthyw/exec"
)
MONTH_NAMES = (
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
)
DAY_NAMES = (
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
)
WEEKLY_COLUMNS = (4, 6, 8, 10, 12, 14)
MONTHLY_COLUMNS = (4, 6, 8, 10)
ALLOWED_STATUSES = {"Hadir", "Terlambat", "Izin", "Sakit", "Alpa"}
STATUS_FILLS = {
    "Hadir": "FFC6EFCE",
    "Izin": "FFBDD7EE",
    "Sakit": "FFFFEB9C",
    "Alpa": "FFFFC7CE",
}
EVALUATION_FILL = "FFFFC7CE"


class PresensiError(Exception):
    """An expected error while downloading or writing attendance data."""


@dataclass(frozen=True)
class Attendance:
    name: str
    status: str
    note: str


class PresensiApi:
    def __init__(self, url: str, timeout: int = 30) -> None:
        self.url = url
        self.timeout = timeout
        self.token = ""

    def post(self, action: str, **payload: Any) -> dict[str, Any]:
        body = {"action": action, **payload}
        if self.token:
            body["token"] = self.token
        request = urllib.request.Request(
            self.url,
            data=json.dumps(body).encode("utf-8"),
            headers={
                "Content-Type": "text/plain;charset=utf-8",
                "Accept": "application/json",
                "User-Agent": "PresensiDigital-Rekap/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                result = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            raise PresensiError(
                f"Server presensi mengembalikan HTTP {error.code} saat menjalankan {action}."
            ) from error
        except urllib.error.URLError as error:
            raise PresensiError(f"Tidak dapat menghubungi server presensi: {error.reason}") from error
        except (TimeoutError, UnicodeDecodeError, json.JSONDecodeError) as error:
            raise PresensiError(f"Respons server untuk {action} tidak dapat dibaca: {error}") from error

        if not isinstance(result, dict):
            raise PresensiError(f"Respons server untuk {action} bukan objek JSON.")
        if result.get("success") is not True:
            raise PresensiError(
                str(result.get("message") or f"Permintaan {action} gagal.")
            )
        return result

    def login(self, username: str, password: str) -> None:
        result = self.post("login", username=username, password=password)
        token = result.get("token")
        if not isinstance(token, str) or not token:
            raise PresensiError("Login berhasil tetapi token sesi tidak ditemukan.")
        self.token = token

    def get_daily_records(self, target_date: date, class_name: str) -> list[Attendance]:
        result = self.post(
            "getRekapHarian",
            tanggal=target_date.isoformat(),
            kelas=class_name,
        )
        data = result.get("data")
        logs = data.get("log") if isinstance(data, dict) else None
        if not isinstance(logs, list):
            raise PresensiError(
                f"Data presensi tanggal {target_date.isoformat()} tidak memiliki daftar log."
            )

        records: list[Attendance] = []
        for entry in logs:
            if not isinstance(entry, dict):
                raise PresensiError("Server mengirim entri presensi dengan format yang tidak valid.")
            name = str(entry.get("nama") or "").strip()
            status = str(entry.get("status") or "").strip().title()
            if not name or status not in ALLOWED_STATUSES:
                raise PresensiError(
                    f"Entri presensi tidak valid untuk {name or '(nama kosong)'}: {status!r}."
                )
            records.append(
                Attendance(
                    name=name,
                    status=status,
                    note=str(entry.get("keterangan") or "").strip(),
                )
            )
        return records

    def get_period_stats(
        self, start_date: date, end_date: date, class_name: str
    ) -> list[dict[str, Any]]:
        result = self.post(
            "getRekapPeriode",
            mulai=start_date.isoformat(),
            selesai=end_date.isoformat(),
            kelas=class_name,
        )
        data = result.get("data")
        students = data.get("perSiswa") if isinstance(data, dict) else None
        if not isinstance(students, list):
            raise PresensiError(
                f"Rekap periode {start_date.isoformat()}–{end_date.isoformat()} tidak valid."
            )
        return students


def normalize_name(value: Any) -> str:
    text = unicodedata.normalize("NFKD", str(value or ""))
    text = "".join(character for character in text if not unicodedata.combining(character))
    return re.sub(r"\s+", " ", text).strip().casefold()


def month_label(month: int) -> str:
    return MONTH_NAMES[month - 1]


def format_date(target_date: date) -> str:
    return (
        f"{DAY_NAMES[target_date.weekday()]}, {target_date.day:02d} "
        f"{month_label(target_date.month)} {target_date.year}"
    )


def attendance_status(value: str) -> str:
    return "Hadir" if value == "Terlambat" else value


def get_template_rows(
    worksheet: Worksheet, first_row: int
) -> list[tuple[int, str]]:
    rows: list[tuple[int, str]] = []
    for row in range(first_row, worksheet.max_row + 1):
        name = worksheet.cell(row=row, column=2).value
        number = worksheet.cell(row=row, column=1).value
        if name is None or not str(name).strip() or number is None:
            continue
        rows.append((row, str(name).strip()))
    if not rows:
        raise PresensiError(
            f"Daftar siswa tidak ditemukan mulai dari baris {first_row} "
            f"pada sheet {worksheet.title!r}."
        )
    return rows


def add_status_color_rules(
    worksheet: Worksheet,
    rows: list[tuple[int, str]],
    columns: tuple[int, ...],
    cell_width: int = 1,
) -> None:
    first_row = rows[0][0]
    last_row = rows[-1][0]
    existing_ranges = {
        str(conditional_formatting.sqref)
        for conditional_formatting in worksheet.conditional_formatting
    }
    for column in columns:
        letter = worksheet.cell(row=first_row, column=column).column_letter
        last_letter = worksheet.cell(
            row=last_row, column=column + cell_width - 1
        ).column_letter
        cell_range = f"{letter}{first_row}:{last_letter}{last_row}"
        if cell_range in existing_ranges:
            continue
        for status, color in STATUS_FILLS.items():
            worksheet.conditional_formatting.add(
                cell_range,
                FormulaRule(
                    formula=[f'${letter}{first_row}="{status}"'],
                    fill=PatternFill(fill_type="solid", fgColor=color),
                ),
            )
        existing_ranges.add(cell_range)


def add_monthly_evaluation_rule(
    worksheet: Worksheet, rows: list[tuple[int, str]]
) -> None:
    first_row = rows[0][0]
    last_row = rows[-1][0]
    cell_range = f"M{first_row}:M{last_row}"
    existing_ranges = {
        str(conditional_formatting.sqref)
        for conditional_formatting in worksheet.conditional_formatting
    }
    if cell_range not in existing_ranges:
        worksheet.conditional_formatting.add(
            cell_range,
            FormulaRule(
                formula=[
                    f'AND($L{first_row}<>"",'
                    f'VALUE(SUBSTITUTE($L{first_row},"%",""))<75)'
                ],
                fill=PatternFill(fill_type="solid", fgColor=EVALUATION_FILL),
            ),
        )


def map_attendance(records: list[Attendance]) -> dict[str, Attendance]:
    by_name: dict[str, Attendance] = {}
    for record in records:
        key = normalize_name(record.name)
        if key in by_name:
            raise PresensiError(
                f"Ada lebih dari satu catatan presensi untuk {record.name!r} pada tanggal yang sama."
            )
        by_name[key] = record
    return by_name


def map_period_stats(
    students: list[dict[str, Any]],
) -> dict[str, dict[str, Any]]:
    by_name: dict[str, dict[str, Any]] = {}
    for student in students:
        if not isinstance(student, dict):
            raise PresensiError("Server mengirim statistik siswa dengan format tidak valid.")
        key = normalize_name(student.get("nama"))
        if not key:
            raise PresensiError("Statistik siswa dari server tidak memiliki nama.")
        if key in by_name:
            raise PresensiError(
                f"Nama siswa {student.get('nama')!r} muncul lebih dari sekali pada rekap periode."
            )
        by_name[key] = student
    return by_name


def load_template(template_path: Path, sheet_name: str) -> tuple[Any, Worksheet]:
    source = template_path.expanduser().resolve()
    if not source.is_file():
        raise PresensiError(f"File template tidak ditemukan: {source}")
    try:
        workbook = load_workbook(source)
    except (OSError, ValueError) as error:
        raise PresensiError(f"Gagal membuka template Excel {source}: {error}") from error
    if sheet_name not in workbook.sheetnames:
        raise PresensiError(
            f"Sheet {sheet_name!r} tidak ada di template {source.name!r}."
        )
    return workbook, workbook[sheet_name]


def save_workbook(workbook: Any, output_path: Path) -> Path:
    destination = output_path.expanduser().resolve()
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            prefix=f".{destination.stem}-",
            suffix=destination.suffix or ".xlsx",
            dir=destination.parent,
            delete=False,
        ) as temporary_file:
            temporary_path = Path(temporary_file.name)
        workbook.save(temporary_path)
        os.replace(temporary_path, destination)
    except OSError as error:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise PresensiError(f"Gagal menyimpan file Excel {destination}: {error}") from error
    return destination


def default_output(template_path: Path) -> Path:
    return template_path


def isi_rekap_harian(
    api: PresensiApi,
    template_path: Path,
    output_path: Path,
    target_date: date,
    class_name: str = "8.G",
) -> Path:
    workbook, worksheet = load_template(template_path, "Sheet1")
    records = map_attendance(api.get_daily_records(target_date, class_name))
    worksheet["A5"] = f"Hari/Tanggal: {format_date(target_date)}"

    template_rows = get_template_rows(worksheet, first_row=9)
    add_status_color_rules(worksheet, template_rows, (4,))
    for row, name in template_rows:
        record = records.get(normalize_name(name))
        worksheet.cell(row=row, column=4).value = (
            attendance_status(record.status) if record else None
        )
        worksheet.cell(row=row, column=5).value = (
            "100%" if record and record.status in {"Hadir", "Terlambat"} else
            "0%" if record else None
        )
        worksheet.cell(row=row, column=6).value = (
            record.note or ("Terlambat" if record.status == "Terlambat" else "")
            if record
            else None
        )

    return save_workbook(workbook, output_path)


def week_dates(reference_date: date) -> list[date]:
    monday = reference_date - timedelta(days=reference_date.weekday())
    return [monday + timedelta(days=offset) for offset in range(6)]


def month_week_ranges(year: int, month: int) -> list[tuple[date, date]]:
    first_day = date(year, month, 1)
    last_day = date(year, month, calendar.monthrange(year, month)[1])
    first_monday = first_day - timedelta(days=first_day.weekday())
    last_sunday = last_day + timedelta(days=6 - last_day.weekday())
    ranges: list[tuple[date, date]] = []
    week_start = first_monday
    while week_start <= last_sunday:
        week_end = week_start + timedelta(days=6)
        clipped_start = max(week_start, first_day)
        clipped_end = min(week_end, last_day)
        ranges.append((clipped_start, clipped_end))
        week_start += timedelta(days=7)
    return ranges


def week_number_in_month(target_date: date) -> int:
    first_day = date(target_date.year, target_date.month, 1)
    first_monday = first_day - timedelta(days=first_day.weekday())
    return (target_date - first_monday).days // 7 + 1


def isi_rekap_mingguan(
    api: PresensiApi,
    template_path: Path,
    output_path: Path,
    target_date: date,
    class_name: str = "8.G",
) -> Path:
    workbook, worksheet = load_template(template_path, "REKAP MINGGUAN")
    worksheet["A5"] = f"Minggu Ke- : {week_number_in_month(target_date)}"
    worksheet["A6"] = f"Bulan : {month_label(target_date.month)}"
    worksheet["A7"] = f"Tahun : {target_date.year}"

    dates = week_dates(target_date)
    daily_maps = [
        map_attendance(api.get_daily_records(day, class_name)) for day in dates
    ]
    for column, day in zip(WEEKLY_COLUMNS, dates):
        worksheet.cell(row=10, column=column).value = format_date(day)

    template_rows = get_template_rows(worksheet, first_row=11)
    add_status_color_rules(
        worksheet, template_rows, WEEKLY_COLUMNS, cell_width=2
    )
    for row, name in template_rows:
        key = normalize_name(name)
        for column, daily_map in zip(WEEKLY_COLUMNS, daily_maps):
            record = daily_map.get(key)
            worksheet.cell(row=row, column=column).value = (
                attendance_status(record.status) if record else None
            )

    return save_workbook(workbook, output_path)


def isi_rekap_bulanan(
    api: PresensiApi,
    template_path: Path,
    output_path: Path,
    target_date: date,
    class_name: str = "8.G",
) -> Path:
    workbook, worksheet = load_template(template_path, "Sheet1")
    ranges = month_week_ranges(target_date.year, target_date.month)
    if len(ranges) > len(MONTHLY_COLUMNS):
        raise PresensiError(
            f"{month_label(target_date.month)} {target_date.year} memiliki "
            f"{len(ranges)} minggu kalender, tetapi template bulanan hanya "
            f"menyediakan {len(MONTHLY_COLUMNS)} slot minggu (D, F, H, J). "
            "Tidak ada file keluaran yang ditulis. Gunakan template dengan slot "
            "minggu yang cukup atau pilih bulan yang muat."
        )

    worksheet["A5"] = f"Bulan : {month_label(target_date.month)}"
    worksheet["A6"] = f"Tahun : {target_date.year}"
    template_rows = get_template_rows(worksheet, first_row=10)
    add_monthly_evaluation_rule(worksheet, template_rows)
    weekly_stats = [
        map_period_stats(api.get_period_stats(start, end, class_name))
        for start, end in ranges
    ]
    total_stats = map_period_stats(
        api.get_period_stats(
            date(target_date.year, target_date.month, 1),
            date(
                target_date.year,
                target_date.month,
                calendar.monthrange(target_date.year, target_date.month)[1],
            ),
            class_name,
        )
    )

    for index, column in enumerate(MONTHLY_COLUMNS):
        if index < len(ranges):
            worksheet.cell(row=9, column=column).value = f"Minggu Ke- {index + 1}"
        else:
            worksheet.cell(row=9, column=column).value = None

    for row, name in template_rows:
        key = normalize_name(name)
        for index, column in enumerate(MONTHLY_COLUMNS):
            stats = weekly_stats[index].get(key) if index < len(weekly_stats) else None
            worksheet.cell(row=row, column=column).value = (
                int(stats.get("hadir") or 0) if stats else None
            )

        stats = total_stats.get(key)
        if stats is None:
            worksheet.cell(row=row, column=12).value = None
            worksheet.cell(row=row, column=13).value = None
        else:
            percentage = int(stats.get("persenHadir") or 0)
            worksheet.cell(row=row, column=12).value = f"{percentage}%"
            worksheet.cell(row=row, column=13).value = (
                "Perlu Perhatian (<75%)" if percentage < 75 else "Baik"
            )

    return save_workbook(workbook, output_path)


def parse_date(value: str) -> date:
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise argparse.ArgumentTypeError(
            "Tanggal harus menggunakan format YYYY-MM-DD."
        )
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise argparse.ArgumentTypeError(
            "Tanggal harus menggunakan format YYYY-MM-DD."
        ) from error


def add_common_arguments(parser: argparse.ArgumentParser, template_name: str) -> None:
    template_path = ROOT_DIR / template_name
    parser.add_argument(
        "--api-url",
        default=DEFAULT_API_URL,
        help="URL Apps Script Web App (default: URL aplikasi PresensiDigital).",
    )
    parser.add_argument(
        "--username",
        help="Username admin; jika tidak diisi, akan diminta secara interaktif.",
    )
    parser.add_argument(
        "--tanggal",
        type=parse_date,
        default=date.today(),
        help="Tanggal acuan (YYYY-MM-DD); untuk rekap mingguan/bulanan menentukan minggu/bulan.",
    )
    parser.add_argument(
        "--template",
        type=Path,
        default=template_path,
        help=f"Path template Excel (default: {template_path}).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="Path keluaran alternatif. Jika tidak diisi, file template yang dipilih akan diperbarui langsung.",
    )
    parser.add_argument("--kelas", default="8.G", help="Filter kelas (default: 8.G).")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Unduh data PresensiDigital dan isi salinan template Excel."
    )
    commands = parser.add_subparsers(dest="jenis", required=True)
    add_common_arguments(
        commands.add_parser("harian", help="Isi template rekap harian."),
        "TEMPLATE REKAP HARIAN.xlsx",
    )
    add_common_arguments(
        commands.add_parser("mingguan", help="Isi template rekap mingguan."),
        "TEMPLATE REKAP MINGGUAN.xlsx",
    )
    add_common_arguments(
        commands.add_parser("bulanan", help="Isi template rekap bulanan."),
        "TEMPLATE REKAP BULANAN.xlsx",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()
    username = args.username or input("Username admin: ").strip()
    if not username:
        print("Error: username admin tidak boleh kosong.", file=sys.stderr)
        return 2
    password = getpass.getpass("Password admin: ")
    if not password:
        print("Error: password admin tidak boleh kosong.", file=sys.stderr)
        return 2

    template_path: Path = args.template
    output_path = args.output or default_output(template_path)
    api = PresensiApi(args.api_url)

    try:
        api.login(username, password)
        writer = {
            "harian": isi_rekap_harian,
            "mingguan": isi_rekap_mingguan,
            "bulanan": isi_rekap_bulanan,
        }[args.jenis]
        result = writer(
            api,
            template_path,
            output_path,
            args.tanggal,
            args.kelas,
        )
    except PresensiError as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print(f"Rekap {args.jenis} berhasil ditulis ke: {result}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
