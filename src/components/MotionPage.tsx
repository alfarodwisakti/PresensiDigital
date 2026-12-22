import { useEffect, type PropsWithChildren } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function MotionPage({ children }: PropsWithChildren) {
  const [scope, animate] = useAnimate();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const root = scope.current as HTMLElement | null;
    if (!root || prefersReducedMotion) return;

    const cards = Array.from(root.querySelectorAll<HTMLElement>('.surface-card'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target as HTMLElement;
        void animate(
          card,
          { opacity: 1, y: 0 },
          { duration: 0.45, delay: (cards.indexOf(card) % 6) * 0.055, ease: 'easeOut' }
        );
        observer.unobserve(card);
      });
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });

    const removeHoverListeners = cards.map((card) => {
      void animate(card, { opacity: 0, y: 16 }, { duration: 0 });

      const onPointerEnter = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        void animate(card, { y: -3, scale: 1.01 }, { type: 'spring', stiffness: 280, damping: 22 });
      };
      const onPointerLeave = () => {
        void animate(card, { y: 0, scale: 1 }, { type: 'spring', stiffness: 280, damping: 22 });
      };

      card.addEventListener('pointerenter', onPointerEnter);
      card.addEventListener('pointerleave', onPointerLeave);
      observer.observe(card);

      return () => {
        card.removeEventListener('pointerenter', onPointerEnter);
        card.removeEventListener('pointerleave', onPointerLeave);
      };
    });

    const textChanges: Array<{
      parent: Node;
      parts: Node[];
      originalText: string;
    }> = [];
    const headings: HTMLElement[] = []; // tidak memecah teks heading: React memiliki node teks tersebut

    headings.forEach((heading) => {
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];
      while (walker.nextNode()) {
        if (walker.currentNode.textContent?.trim()) textNodes.push(walker.currentNode as Text);
      }

      textNodes.forEach((textNode) => {
        const parent = textNode.parentNode;
        const originalText = textNode.textContent ?? '';
        if (!parent) return;

        const fragment = document.createDocumentFragment();
        const parts = originalText.match(/\s+|[^\s]+/g) ?? [];
        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            fragment.append(document.createTextNode(part));
          } else {
            const word = document.createElement('span');
            word.className = 'scroll-reveal-word';
            word.textContent = part;
            word.style.display = 'inline-block';
            fragment.append(word);
          }
        });

        const insertedParts = Array.from(fragment.childNodes);
        parent.replaceChild(fragment, textNode);
        textChanges.push({ parent, parts: insertedParts, originalText });
      });
    });

    const context = gsap.context(() => {
      headings.forEach((heading) => {
        const words = heading.querySelectorAll('.scroll-reveal-word');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.035,
            ease: 'power3.out',
            scrollTrigger: { trigger: heading, start: 'top 88%', once: true }
          }
        );
      });
    }, root);

    return () => {
      observer.disconnect();
      removeHoverListeners.forEach((remove) => remove());
      context.revert();
      textChanges.forEach(({ parent, parts, originalText }) => {
        if (!parts.length || parts.some((part) => part.parentNode !== parent)) return;
        parent.insertBefore(document.createTextNode(originalText), parts[0]);
        parts.forEach((part) => part.parentNode?.removeChild(part));
      });
    };
  }, [animate, prefersReducedMotion, scope]);

  return (
    <motion.div
      ref={scope}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
