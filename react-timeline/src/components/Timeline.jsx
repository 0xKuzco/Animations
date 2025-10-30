import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Timeline.css';

gsap.registerPlugin(ScrollTrigger);

const Timeline = () => {
  const timelineRef = useRef(null);
  const lineRef = useRef(null);
  const dotsRef = useRef([]);
  const itemsRef = useRef([]);

  const timelineEvents = [
    {
      title: 'Traditional Banking',
      description: 'Monolithic institutions own the entire stack. Limited distribution, slow settlement.',
      items: [
        'Vertically integrated: balance sheet + UX',
        'Days-long settlement, manual underwriting'
      ]
    },
    {
      title: 'Fintech Partnerships',
      description: 'UX separates but remains coupled to single lenders. Better experience, same constraints.',
      items: [
        'White-label partnerships, improved UX',
        'Still dependent on partner bank capacity'
      ]
    },
    {
      title: 'Decoupled Infrastructure',
      description: 'Complete separation: neobanks access diverse lender networks through neutral middleware. Instant settlement via stablecoins.',
      items: [
        'Many-to-many routing, real-time competitive offers',
        'Instant settlement replaces T+3 batch processes'
      ]
    }
  ];

  useEffect(() => {
    if (!timelineRef.current || !lineRef.current) return;

    const ctx = gsap.context(() => {
      // Animate the line fill
      gsap.fromTo(
        lineRef.current,
        { height: '0%' },
        {
          height: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top center',
            end: 'bottom center',
            scrub: 0.5,
            onUpdate: (self) => {
              // Calculate the actual height of the line in pixels
              const progress = self.progress;
              const timelineHeight = timelineRef.current.offsetHeight;
              const lineHeight = progress * timelineHeight;

              // Update dots based on whether the line has reached them
              dotsRef.current.forEach((dot, index) => {
                if (!dot || !itemsRef.current[index]) return;

                // Get the vertical position of this dot relative to the timeline container
                const dotElement = itemsRef.current[index];
                const dotOffsetTop = dotElement.offsetTop;

                // Check if the line has reached this dot's position
                // Add a small buffer (10px) so it fills slightly before the line reaches
                const hasReached = lineHeight >= (dotOffsetTop - 10);

                if (hasReached) {
                  gsap.to(dot, {
                    backgroundColor: '#1a1a1a',
                    scale: 1.1,
                    duration: 0.3,
                    ease: 'back.out(1.7)'
                  });
                } else {
                  gsap.to(dot, {
                    backgroundColor: '#a8a297',
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                  });
                }
              });
            }
          }
        }
      );

      // Animate each timeline item
      itemsRef.current.forEach((item, index) => {
        if (!item) return;

        // Initial state - items start slightly faded and translated
        gsap.set(item, {
          opacity: 0.3,
          x: 30
        });

        // Animate in as they come into view
        gsap.to(item, {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 80%',
            end: 'top 50%',
            scrub: 0.5,
          }
        });

        // Animate list items with stagger
        const listItems = item.querySelectorAll('.timeline-list li');
        if (listItems.length > 0) {
          gsap.fromTo(
            listItems,
            { opacity: 0, x: 20 },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: item,
                start: 'top 70%',
                end: 'top 40%',
                scrub: 0.5,
              }
            }
          );
        }
      });
    }, timelineRef);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div className="timeline-container">
      <div className="timeline" ref={timelineRef}>
        {/* Fixed grey background line */}
        <div className="timeline-line-bg" />

        {/* Animated fill line */}
        <div className="timeline-line-fill" ref={lineRef} />

        {timelineEvents.map((event, index) => (
          <div
            key={index}
            className="timeline-item"
            ref={(el) => (itemsRef.current[index] = el)}
          >
            <div className="timeline-marker">
              <div
                className="timeline-dot"
                ref={(el) => (dotsRef.current[index] = el)}
              />
            </div>
            <div className="timeline-content">
              <h3 className="timeline-title">{event.title}</h3>
              {event.description && (
                <p className="timeline-description">{event.description}</p>
              )}
              {event.items.length > 0 && (
                <ul className="timeline-list">
                  {event.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
