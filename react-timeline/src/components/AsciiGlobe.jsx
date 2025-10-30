import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AsciiEffect } from 'three/examples/jsm/effects/AsciiEffect.js';
import './AsciiGlobe.css';

const AsciiGlobe = () => {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const effectRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      70,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      1,
      1000
    );
    camera.position.z = 300;

    // Lighting
    const pointLight1 = new THREE.PointLight(0xffffff, 2, 0, 0);
    pointLight1.position.set(300, 300, 300);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 0.8, 0, 0);
    pointLight2.position.set(-300, -300, -300);
    scene.add(pointLight2);

    // Create wireframe globe - single mesh approach
    const globeGeometry = new THREE.SphereGeometry(100, 24, 24);
    const globeMaterial = new THREE.MeshPhongMaterial({
      color: 0x4a4a4a,
      wireframe: true,
      flatShading: false
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    rendererRef.current = renderer;

    // ASCII Effect
    const effect = new AsciiEffect(renderer, ' .:-+*=%@#', { invert: false });
    effect.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    effect.domElement.style.color = '#4a4a4a';
    effect.domElement.style.backgroundColor = 'transparent';
    effect.domElement.style.lineHeight = '1';
    effectRef.current = effect;

    containerRef.current.appendChild(effect.domElement);

    // Animation
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      // Smooth continuous rotation
      globe.rotation.y += 0.003;
      globe.rotation.x += 0.001;

      effect.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      effect.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (containerRef.current && effectRef.current) {
        containerRef.current.removeChild(effectRef.current.domElement);
      }
      globeGeometry.dispose();
      globeMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="ascii-globe-container" />;
};

export default AsciiGlobe;
