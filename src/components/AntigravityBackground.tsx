import React, { useEffect, useRef } from 'react';

interface AntigravityBackgroundProps {
  theme: 'dark' | 'light';
}

interface Particle {
  x: number;
  y: number;
  z: number; // For 3D depth effect
  ox: number; // Original x relative to center
  oy: number; // Original y relative to center
  vx: number;
  vy: number;
  vz: number; // depth speed
  radius: number;
  color: string;
  alpha: number;
}

export const AntigravityBackground: React.FC<AntigravityBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    // Define color palettes based on Google Antigravity website layout (multi-colored stardust)
    const getColors = () => {
      if (theme === 'dark') {
        return [
          'rgba(66, 133, 244, 0.8)',   // Google Blue
          'rgba(234, 67, 53, 0.8)',    // Google Red
          'rgba(251, 188, 5, 0.8)',    // Google Yellow
          'rgba(52, 168, 83, 0.8)',    // Google Green
          'rgba(168, 85, 247, 0.8)',   // Purple
          'rgba(6, 182, 212, 0.8)'     // Cyan
        ];
      } else {
        return [
          'rgba(66, 133, 244, 0.65)',  // Google Blue
          'rgba(234, 67, 53, 0.65)',   // Google Red
          'rgba(251, 188, 5, 0.65)',   // Google Yellow
          'rgba(52, 168, 83, 0.65)',   // Google Green
          'rgba(168, 85, 247, 0.65)',  // Purple
          'rgba(6, 182, 212, 0.65)'    // Cyan
        ];
      }
    };

    let particles: Particle[] = [];
    const maxParticles = 120;

    const createParticle = (isInitial = false): Particle => {
      const colors = getColors();
      const randColor = colors[Math.floor(Math.random() * colors.length)];
      
      // Radiate from center of screen
      const centerX = width / 2;
      const centerY = height / 2;

      // Spawn near the center or randomly distributed initially
      const angle = Math.random() * Math.PI * 2;
      const distance = isInitial ? Math.random() * Math.min(width, height) * 0.7 : Math.random() * 20 + 2;

      const px = centerX + Math.cos(angle) * distance;
      const py = centerY + Math.sin(angle) * distance;

      return {
        x: px,
        y: py,
        z: isInitial ? Math.random() * 800 + 100 : 1000, // Z depth
        ox: px - centerX,
        oy: py - centerY,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: Math.random() * 3 + 1, // Velocity radiating outward
        radius: Math.random() * 1.5 + 0.8,
        color: randColor,
        alpha: isInitial ? Math.random() * 0.6 + 0.2 : 0 // Fade in initially
      };
    };

    // Initialize particles
    for (let i = 0; i < maxParticles; i++) {
      particles.push(createParticle(true));
    }

    // Handle clicks to emit mini bursts
    const handleCanvasClick = (e: MouseEvent) => {
      const clickX = e.clientX;
      const clickY = e.clientY;
      const colors = getColors();

      // Emit 15 rapid outward-bursting particles at click location
      for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];

        particles.push({
          x: clickX,
          y: clickY,
          z: 500,
          ox: clickX - width / 2,
          oy: clickY - height / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          vz: -2, // Move forward faster
          radius: Math.random() * 2 + 1,
          color,
          alpha: 1
        });
      }

      // Keep array size optimized
      if (particles.length > maxParticles + 40) {
        particles.splice(0, particles.length - (maxParticles + 40));
      }
    };

    window.addEventListener('click', handleCanvasClick);

    // Track mouse coordinates for anti-gravity attraction/repulsion warp
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Watch parent dimensions to prevent incorrect viewport styling
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        width = newWidth || window.innerWidth;
        height = newHeight || window.innerHeight;
        canvas.width = width;
        canvas.height = height;
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const mouse = mouseRef.current;

      // Draw and update each particle
      particles.forEach((p, index) => {
        // Move towards user (simulate depth)
        p.z -= p.vz;

        // Radiate coordinates based on perspective projection
        const fov = 400; // perspective field of view
        const scale = fov / (fov + p.z);
        
        // Compute radiated screen position from original centered coordinates
        let sx = centerX + p.ox * scale;
        let sy = centerY + p.oy * scale;

        // Apply auxiliary drift speed
        p.ox += p.vx;
        p.oy += p.vy;

        // Interactive mouse gravity effect (Antigravity warp)
        if (mouse.active) {
          const dx = sx - mouse.x;
          const dy = sy - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxInfluence = 180;

          if (dist < maxInfluence) {
            // Apply a gentle force pushing or pulling based on theme
            const force = (maxInfluence - dist) / maxInfluence;
            const pushFactor = theme === 'dark' ? 1.5 : -1.2; // Dark pushes, light pulls slightly
            sx += (dx / dist) * force * 15 * pushFactor;
            sy += (dy / dist) * force * 15 * pushFactor;
          }
        }

        // Fade in as they come into view, fade out near the outer edges
        if (p.alpha < 1) p.alpha += 0.02;

        // Reset particle if it goes out of screen bounds or reaches negative depth
        const isOutOfBounds = 
          sx < -50 || sx > width + 50 || 
          sy < -50 || sy > height + 50 || 
          p.z <= -fov;

        if (isOutOfBounds) {
          particles[index] = createParticle(false);
          return;
        }

        // Draw particle point
        ctx.beginPath();
        const currentRadius = p.radius * scale * 1.5;
        ctx.arc(sx, sy, Math.max(0.4, currentRadius), 0, Math.PI * 2);
        
        // Calculate transparency with z depth and birth factor
        const depthAlpha = Math.min(1, (1000 - p.z) / 400) * p.alpha;
        ctx.fillStyle = p.color.replace('0.75', (0.75 * depthAlpha).toString()).replace('0.55', (0.55 * depthAlpha).toString());
        ctx.fill();

        // Connect nearby particles with subtle light webs for digital-synapse effect
        for (let j = index + 1; j < particles.length; j++) {
          const other = particles[j];
          const otherScale = fov / (fov + other.z);
          const ox_screen = centerX + other.ox * otherScale;
          const oy_screen = centerY + other.oy * otherScale;
          
          const dx = sx - ox_screen;
          const dy = sy - oy_screen;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 75 && Math.abs(p.z - other.z) < 150) {
            const alphaFactor = (1 - dist / 75) * 0.12 * depthAlpha;
            ctx.strokeStyle = theme === 'dark' 
              ? `rgba(16, 185, 129, ${alphaFactor})` 
              : `rgba(79, 70, 229, ${alphaFactor * 0.8})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ox_screen, oy_screen);
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [theme]);

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
    </div>
  );
};
