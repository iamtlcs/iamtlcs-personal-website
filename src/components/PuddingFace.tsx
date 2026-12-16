// The little caramel pudding on the back of Simon's portrait.
export function Pudding() {
  return (
    <g
      className="pudding"
      stroke="#45251e"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#ffecb7"
        d="M3 28C-1 15 9 2 23 2s24 10 22 25c-1 9-10 13-22 13S5 37 3 28Z"
      />
      <path
        fill="#b66941"
        d="M8 9C13 3 17 2 23 2c7 0 13 2 16 7-5 6-25 8-31 0Z"
      />
      <path fill="none" stroke="#f6c492" strokeWidth="2.5" d="M15 8q3-2 7-2" />
      <g fill="#feae98" stroke="none">
        <ellipse cx="13" cy="27" rx="4.7" ry="2.7" />
        <ellipse cx="38" cy="26" rx="4" ry="2.6" />
      </g>
      <g className="pudding-eyes" stroke="none" fill="#45251e">
        <ellipse cx="17" cy="22" rx="2.5" ry="3.2" />
        <ellipse cx="34" cy="21" rx="2.5" ry="3.2" />
        <circle cx="17.5" cy="21" r="1" fill="white" />
        <circle cx="34.5" cy="20" r="1" fill="white" />
      </g>
      <path fill="none" d="M22 26q2 3 4-1 2 3 4 0" />
      <path className="paw" fill="#ffecb7" d="M6 27C0 24-3 29 2 34q4 4 7-1" />
      <path fill="#ffecb7" d="M38 32q7-8 9-2c1 5-5 7-7 6" />
    </g>
  );
}
