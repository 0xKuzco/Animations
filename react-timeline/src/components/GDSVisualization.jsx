import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import './GDSVisualization.css';

const GDSVisualization = () => {
  const svgRef = useRef(null);
  const [particles, setParticles] = useState([]);
  const particleIdRef = useRef(0);

  // Network positions
  const neobanks = [
    { id: 'neo1', x: 100, y: 150 },
    { id: 'neo2', x: 100, y: 300 },
    { id: 'neo3', x: 100, y: 450 }
  ];

  const gdsHub = { x: 500, y: 300 };

  const lenders = [
    { id: 'lend1', x: 900, y: 100 },
    { id: 'lend2', x: 900, y: 233 },
    { id: 'lend3', x: 900, y: 367 },
    { id: 'lend4', x: 900, y: 500 }
  ];

  const animateApplication = (sourceNeobank) => {
    const appId = particleIdRef.current++;

    // 1. Application goes from neobank to GDS
    const application = {
      id: `app-${appId}`,
      x: sourceNeobank.x,
      y: sourceNeobank.y,
      type: 'application',
      fromNeobank: sourceNeobank
    };

    setParticles(prev => [...prev, application]);

    setTimeout(() => {
      const appEl = document.getElementById(application.id);
      if (!appEl) return;

      // Animate to GDS hub
      gsap.to(appEl, {
        attr: { cx: gdsHub.x, cy: gdsHub.y },
        duration: 1.2,
        ease: 'power2.inOut',
        onComplete: () => {
          // 2. Broadcast application to ALL lenders (clone for each)
          const offerPromises = lenders.map((lender, idx) => {
            return new Promise((resolve) => {
              setTimeout(() => {
                const appToLender = {
                  id: `app-to-${lender.id}-${appId}`,
                  x: gdsHub.x,
                  y: gdsHub.y,
                  type: 'application',
                  toLender: lender
                };

                setParticles(prev => [...prev, appToLender]);

                setTimeout(() => {
                  const appToLenderEl = document.getElementById(appToLender.id);
                  if (!appToLenderEl) return;

                  // Animate application to lender
                  gsap.to(appToLenderEl, {
                    attr: { cx: lender.x, cy: lender.y },
                    duration: 1.0,
                    ease: 'power2.inOut',
                    onComplete: () => {
                      // Remove application at lender
                      setParticles(prev => prev.filter(p => p.id !== appToLender.id));

                      // Pause, then lender creates offer
                      setTimeout(() => {
                        const offer = {
                          id: `offer-${appId}-${lender.id}`,
                          x: lender.x - 6, // Store as top-left corner for rect
                          y: lender.y - 6,
                          type: 'offer',
                          fromLender: lender,
                          sourceNeobank: sourceNeobank // Store the source
                        };

                        setParticles(prev => [...prev, offer]);

                        setTimeout(() => {
                          const offerEl = document.getElementById(offer.id);
                          if (!offerEl) {
                            console.log('Offer element not found:', offer.id);
                            resolve();
                            return;
                          }

                          console.log(`Offer ${offer.id} going from lender ${lender.id} back to neobank ${sourceNeobank.id}`);

                          // 3. Offer back to GDS
                          gsap.to(offerEl, {
                            attr: {
                              x: gdsHub.x - 6,
                              y: gdsHub.y - 6
                            },
                            duration: 1.0,
                            ease: 'power2.inOut',
                            onComplete: () => {
                              console.log(`Offer ${offer.id} reached GDS, now routing to neobank ${sourceNeobank.id}`);
                              // 4. GDS routes offer to neobank
                              gsap.to(offerEl, {
                                attr: {
                                  x: sourceNeobank.x - 6,
                                  y: sourceNeobank.y - 6
                                },
                                duration: 1.0,
                                ease: 'power2.inOut',
                                onComplete: () => {
                                  console.log(`Offer ${offer.id} reached neobank ${sourceNeobank.id}`);
                                  // Remove offer at neobank
                                  setParticles(prev => prev.filter(p => p.id !== offer.id));
                                  resolve();
                                }
                              });
                            }
                          });
                        }, 50);
                      }, 500); // Pause at lender
                    }
                  });
                }, 50);
              }, idx * 200); // Stagger broadcast
            });
          });

          // Remove original application from GDS after broadcast
          setParticles(prev => prev.filter(p => p.id !== application.id));

          // 5. After all offers return, neobank sends acceptance
          Promise.all(offerPromises).then(() => {
            setTimeout(() => {
              const chosenLender = lenders[Math.floor(Math.random() * lenders.length)];
              const acceptance = {
                id: `accept-${appId}`,
                x: sourceNeobank.x,
                y: sourceNeobank.y,
                type: 'acceptance',
                toLender: chosenLender
              };

              setParticles(prev => [...prev, acceptance]);

              setTimeout(() => {
                const acceptEl = document.getElementById(acceptance.id);
                if (!acceptEl) return;

                // Acceptance to GDS
                gsap.to(acceptEl, {
                  attr: { cx: gdsHub.x, cy: gdsHub.y },
                  duration: 1.0,
                  ease: 'power2.inOut',
                  onComplete: () => {
                    // GDS routes to chosen lender
                    gsap.to(acceptEl, {
                      attr: { cx: chosenLender.x, cy: chosenLender.y },
                      duration: 1.0,
                      ease: 'power2.inOut',
                      onComplete: () => {
                        setParticles(prev => prev.filter(p => p.id !== acceptance.id));
                      }
                    });
                  }
                });
              }, 50);
            }, 500);
          });
        }
      });
    }, 100);
  };

  useEffect(() => {
    // Spawn applications periodically
    const interval = setInterval(() => {
      const randomNeobank = neobanks[Math.floor(Math.random() * neobanks.length)];
      animateApplication(randomNeobank);
    }, 8000); // Slower to show full flow

    // Start first animation immediately
    setTimeout(() => {
      animateApplication(neobanks[0]);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="gds-visualization">
      <svg
        ref={svgRef}
        className="gds-svg"
        viewBox="0 0 1000 600"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Connection lines - Neobanks to GDS */}
        {neobanks.map(neo => (
          <line
            key={`line-neo-${neo.id}`}
            x1={neo.x}
            y1={neo.y}
            x2={gdsHub.x}
            y2={gdsHub.y}
            stroke="#a8a297"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.3"
          />
        ))}

        {/* Connection lines - GDS to Lenders */}
        {lenders.map(lender => (
          <line
            key={`line-lend-${lender.id}`}
            x1={gdsHub.x}
            y1={gdsHub.y}
            x2={lender.x}
            y2={lender.y}
            stroke="#a8a297"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.3"
          />
        ))}

        {/* Neobanks - Mobile/Wallet Icons */}
        {neobanks.map(neo => (
          <g key={neo.id} transform={`translate(${neo.x}, ${neo.y})`}>
            <rect x="-20" y="-30" width="40" height="60" rx="8" fill="none" stroke="#2a2a2a" strokeWidth="2" />
            <rect x="-15" y="-25" width="30" height="40" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
            <circle cx="0" cy="25" r="3" fill="#2a2a2a" />
            <text x="0" y="55" textAnchor="middle" fontSize="12" fill="#4a4a4a">Neobank</text>
          </g>
        ))}

        {/* GDS Hub - Portola Logo */}
        <g transform={`translate(${gdsHub.x}, ${gdsHub.y})`}>
          <g transform="scale(0.15) translate(-198.5, -299.5)">
            <path d="M390,197.48h-24c0-92.9-75.58-168.48-168.48-168.48S29.04,104.58,29.04,197.48H5.04C5.04,91.35,91.39,5,197.52,5s192.48,86.35,192.48,192.48Z" fill="#2a2a2a"/>
            <path d="M378,206.57c-6.63,0-12-5.37-12-12,0-68.97-56.12-125.09-125.09-125.09-33.44,0-64.83,12.92-88.38,36.39-23.56,23.48-36.53,54.79-36.53,88.18,0,6.63-5.37,12-12,12s-12-5.37-12-12c0-39.81,15.48-77.16,43.59-105.18,28.08-27.98,65.48-43.39,105.32-43.39,82.21,0,149.09,66.88,149.09,149.09,0,6.63-5.37,12-12,12Z" fill="#2a2a2a"/>
            <path d="M390,195.3h-24c0-45.44-37.48-82.41-83.54-82.41s-83.54,36.97-83.54,82.41h-24c0-58.67,48.24-106.41,107.54-106.41s107.54,47.73,107.54,106.41Z" fill="#2a2a2a"/>
            <path d="M390,196.55h-24c0-25.53-21.08-46.3-47-46.3s-47,20.77-47,46.3h-24c0-38.76,31.85-70.3,71-70.3s71,31.54,71,70.3Z" fill="#2a2a2a"/>
            <rect x="3.43" y="512" width="270.14" height="24" transform="translate(-214.97 113.13) rotate(-25.9)" fill="#2a2a2a"/>
            <rect x="248" y="193" width="24" height="272" fill="#2a2a2a"/>
            <rect x="175" y="190.81" width="24" height="305.19" fill="#2a2a2a"/>
            <path d="M104,548c-6.63,0-12-5.37-12-12V194.05c0-6.63,5.37-12,12-12s12,5.37,12,12v341.95c0,6.63-5.37,12-12,12Z" fill="#2a2a2a"/>
            <polygon points="5 595.03 5 195 29 195 29 570.97 364.06 570.03 366 193.94 390 194.06 387.94 593.97 5 595.03" fill="#2a2a2a"/>
            <rect x="260" y="453" width="117" height="24" fill="#2a2a2a"/>
          </g>
          <text x="0" y="70" textAnchor="middle" fontSize="12" fill="#4a4a4a">GDS Hub</text>
        </g>

        {/* Lenders - Building Icons */}
        {lenders.map(lender => (
          <g key={lender.id} transform={`translate(${lender.x}, ${lender.y})`}>
            <rect x="-25" y="-30" width="50" height="60" fill="none" stroke="#2a2a2a" strokeWidth="2" />
            <rect x="-20" y="-25" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-8" y="-25" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="4" y="-25" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-20" y="-12" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-8" y="-12" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="4" y="-12" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-20" y="1" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-8" y="1" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="4" y="1" width="8" height="8" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            <rect x="-10" y="14" width="20" height="16" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
            <text x="0" y="50" textAnchor="middle" fontSize="12" fill="#4a4a4a">Lender</text>
          </g>
        ))}

        {/* Animated Particles */}
        {particles.map(particle => {
          if (particle.type === 'application') {
            // Solid circle for application
            return (
              <circle
                key={particle.id}
                id={particle.id}
                cx={particle.x}
                cy={particle.y}
                r="7"
                fill="#2a2a2a"
                opacity="0.9"
              />
            );
          } else if (particle.type === 'offer') {
            // Square for offer
            return (
              <rect
                key={particle.id}
                id={particle.id}
                x={particle.x}
                y={particle.y}
                width="12"
                height="12"
                fill="none"
                stroke="#2a2a2a"
                strokeWidth="2"
                opacity="0.8"
              />
            );
          } else if (particle.type === 'acceptance') {
            // Diamond for acceptance
            return (
              <rect
                key={particle.id}
                id={particle.id}
                x={particle.x - 7}
                y={particle.y - 7}
                width="14"
                height="14"
                fill="#2a2a2a"
                opacity="0.9"
                transform={`rotate(45 ${particle.x} ${particle.y})`}
              />
            );
          }
          return null;
        })}
      </svg>

      <div className="gds-legend">
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect x="6" y="3" width="12" height="18" rx="2" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
          </svg>
          <span>Neobanks</span>
        </div>
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect x="4" y="6" width="16" height="5" rx="1" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
          </svg>
          <span>GDS Hub</span>
        </div>
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect x="6" y="4" width="12" height="16" fill="none" stroke="#2a2a2a" strokeWidth="1.5" />
          </svg>
          <span>Lenders</span>
        </div>
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="5" fill="#2a2a2a" />
          </svg>
          <span>Application</span>
        </div>
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect x="7" y="7" width="10" height="10" fill="none" stroke="#2a2a2a" strokeWidth="2" />
          </svg>
          <span>Offer</span>
        </div>
        <div className="legend-item">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" fill="#2a2a2a" transform="rotate(45 12 12)" />
          </svg>
          <span>Acceptance</span>
        </div>
      </div>
    </div>
  );
};

export default GDSVisualization;
