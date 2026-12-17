const Logo = ({ size = "md" }) => {
  const boxSize = size === "lg" ? "h-11 w-11" : "h-10 w-10";

  return (
    <div
      className={`flex ${boxSize} shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path
          d="M16 31L32 18L48 31"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 28V45C21 46.1046 21.8954 47 23 47H41C42.1046 47 43 46.1046 43 45V28"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M29 47V37C29 35.8954 29.8954 35 31 35H33C34.1046 35 35 35.8954 35 37V47"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M47 13L48.4 16.6L52 18L48.4 19.4L47 23L45.6 19.4L42 18L45.6 16.6L47 13Z"
          fill="#67E8F9"
        />
      </svg>
    </div>
  );
};

export default Logo;
