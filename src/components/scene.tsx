import Image from "next/image";

function Cloud({ className }: { className: string }) {
  return (
    <svg
      className={`cloud ${className}`}
      viewBox="0 0 84 22"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 19h8v-2h4v-3h6v-3h4V7h5V4h5V1h11v2h4v3h4v6h3V9h6v2h3v4h6v2h6v2h9v1H0z" />
      <path opacity=".7" d="M10 21h35v1H10zM0 15h6v1H0zM69 12h8v1h-8z" />
      <path
        fill="#b6d9ff"
        opacity=".45"
        d="M17 17h6v-2h5v-4h5V9h4v4h-4v3h8v-2h4v2h12v-2h3v3h7v2H17z"
      />
    </svg>
  );
}

export function Scene() {
  return (
    <>
      <div className="atmosphere" aria-hidden="true">
        <div className="sky" />
        <div className="stars" />
        <Cloud className="west" />
        <Cloud className="east" />
        <Cloud className="middle" />
        <svg className="flock" viewBox="0 0 116 64" fill="currentColor">
          <path d="M0 21h7v3h4v3h4v-4h5v-3h7v3h-5v3h-5v4h-3v2h-3v-3H8v-3H5v-2H0z" />
          <path d="M49 0h8v3h4v4h3V5h4V2h8v3h-6v3h-4v3h-6V9h-3V6h-3V3h-5z" />
          <path d="M84 40h6v2h4v3h2v-2h4v-2h5v3h-4v2h-3v3h-5v-3h-4v-3h-5z" />
        </svg>
      </div>
      <div className="island" aria-hidden="true">
        <Image src="/art/studio.webp" width={1402} height={1122} unoptimized preload alt="" />
        <span className="water" />
        <span className="spark s1" />
        <span className="spark s2" />
        <span className="spark s3" />
      </div>
    </>
  );
}
