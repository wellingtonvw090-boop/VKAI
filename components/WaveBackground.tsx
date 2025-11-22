import React from 'react';

export const WaveBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 bg-gradient-to-b from-indigo-900 to-purple-800 overflow-hidden">
      <div className="absolute bottom-0 w-full h-64 md:h-96">
        {/* Wave 1 */}
        <svg
          className="absolute bottom-0 left-0 w-full h-full animate-wave-slow opacity-70 text-purple-500 fill-current"
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          shapeRendering="auto"
        >
          <defs>
            <path
              id="gentle-wave"
              d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
            />
          </defs>
          <g className="parallax">
            <use xlinkHref="#gentle-wave" x="48" y="0" />
          </g>
        </svg>
        
        {/* Wave 2 */}
        <svg
          className="absolute bottom-0 left-0 w-full h-full animate-wave-fast opacity-50 text-indigo-400 fill-current"
          style={{ animationDelay: '-2s', bottom: '-10px' }}
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          shapeRendering="auto"
        >
           <g className="parallax">
            <use xlinkHref="#gentle-wave" x="48" y="3" />
          </g>
        </svg>

         {/* Wave 3 */}
         <svg
          className="absolute bottom-0 left-0 w-full h-full animate-wave-slow opacity-30 text-blue-500 fill-current"
          style={{ animationDelay: '-5s', bottom: '-20px' }}
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          shapeRendering="auto"
        >
           <g className="parallax">
            <use xlinkHref="#gentle-wave" x="48" y="5" />
          </g>
        </svg>
      </div>
    </div>
  );
};