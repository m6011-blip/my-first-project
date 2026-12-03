export const Planet = ({size = 500, gray = false, rot = 0}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: gray
        ? `radial-gradient(circle at 35% 30%, #eee 0%, #bbb 30%, #666 70%, #222 100%)`
        : `radial-gradient(ellipse 30% 28% at ${55 + rot * 0.1}% 55%, #f5e6cf 0%, rgba(245,230,207,0) 100%),
           radial-gradient(circle at 30% 28%, #e8c9a8 0%, #c98f72 35%, #8b4a45 70%, #3a1d27 100%)`,
      boxShadow: gray ? 'none' : 'inset -40px -30px 80px rgba(20,10,30,0.6), 0 0 80px rgba(120,150,255,0.25)',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {!gray && (
      <>
        <div style={{position: 'absolute', left: '12%', top: '18%', width: '28%', height: '18%', borderRadius: '50%', background: 'rgba(90,120,200,0.55)', filter: 'blur(14px)'}} />
        <div style={{position: 'absolute', left: '48%', top: '70%', width: '30%', height: '15%', borderRadius: '50%', background: 'rgba(210,90,70,0.5)', filter: 'blur(16px)'}} />
      </>
    )}
  </div>
);
