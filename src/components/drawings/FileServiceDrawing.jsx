import useDrawOnce from './useDrawOnce';

const LABEL = 'Tenant A sends two requests to the File Service API. The request for its own file is given a link. The request for Tenant B’s file stops at Tenant B’s boundary and gets 404, not 403.';

const File = ({ x, y }) => <path className="file" transform={`translate(${x} ${y})`} d="M-11 -15H4L11 -8V15H-11Z M4 -15V-8H11" />;
const Stop = ({ x, y }) => <path className="stop outcome" d={`M${x - 10} ${y - 10}L${x + 10} ${y + 10}M${x + 10} ${y - 10}L${x - 10} ${y + 10}`} />;

/** Verified by test_multi_tenant_isolation_prevents_cross_access in the file-service-server repository. */
export default function FileServiceDrawing() {
  const [ref, className] = useDrawOnce();
  return (
    <div ref={ref} className={className}>
      <svg className="drawing-wide" viewBox="0 0 1120 380" role="img" aria-label={LABEL}>
        <rect className="own" x="640" y="38" width="440" height="140" rx="6" />
        <rect className="other" x="640" y="208" width="440" height="140" rx="6" />
        <path className="refused" pathLength="1" d="M368 108C452 108 438 278 520 278H612" />
        <path className="road" pathLength="1" d="M52 108H960" />
        <circle className="node" cx="52" cy="108" r="10" />
        <circle className="node" cx="368" cy="108" r="13" />
        <File x="976" y="108" /><File x="976" y="278" />
        <Stop x={620} y={278} />
        <g fontSize="20">
          <text x="40" y="74">Tenant A’s requests</text>
          <text x="368" y="74" textAnchor="middle">File Service API</text>
          <text x="664" y="80">Tenant A</text>
          <text x="664" y="250">Tenant B</text>
          <text className="soft" x="664" y="148">Its own file: gets a link</text>
          <text className="soft" x="664" y="318">Hidden from Tenant A</text>
        </g>
        <text className="outcome" x="604" y="324" textAnchor="end" fontSize="26">404, not 403</text>
      </svg>
      <svg className="drawing-narrow" viewBox="0 0 340 396" role="img" aria-label={LABEL}>
        <rect className="own" x="92" y="150" width="236" height="88" rx="6" />
        <rect className="other" x="92" y="258" width="236" height="88" rx="6" />
        <path className="refused" pathLength="1" d="M28 104V302H66" />
        <path className="road" pathLength="1" d="M28 28V194H280" />
        <circle className="node" cx="28" cy="28" r="9" />
        <circle className="node" cx="28" cy="100" r="11" />
        <File x="296" y="194" /><File x="296" y="302" />
        <Stop x={74} y={302} />
        <g fontSize="16">
          <text x="50" y="34">Tenant A’s requests</text>
          <text x="50" y="106">File Service API</text>
          <text x="106" y="176">Tenant A</text>
          <text x="106" y="284">Tenant B</text>
        </g>
        <g fontSize="14">
          <text className="soft" x="106" y="224">Its own file: gets a link</text>
          <text className="soft" x="106" y="332">Hidden from Tenant A</text>
        </g>
        <text className="outcome" x="16" y="380" fontSize="20">404, not 403</text>
      </svg>
    </div>
  );
}
