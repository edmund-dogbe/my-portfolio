import useDrawOnce from './useDrawOnce';

/** From the SAM template: the web ACL blocks by default and allows only requests carrying CloudFront's secret. */
export default function EventConnectDrawing() {
  const [ref, className] = useDrawOnce();
  return (
    <div ref={ref} className={className}>
      <svg viewBox="0 0 340 300" role="img"
        aria-label="A visitor’s request goes through CloudFront, which adds a secret, passes the WAF and a second check in Lambda, and is saved in DynamoDB. A request that skips CloudFront is blocked at the WAF.">
        <path className="boundary" d="M12 176H328" />
        <path className="refused" pathLength="1" d="M34 36H290V148" />
        <path className="road" pathLength="1" d="M34 36V274" />
        <circle className="node" cx="34" cy="36" r="9" />
        <circle className="node" cx="34" cy="100" r="9" />
        <circle className="node" cx="34" cy="224" r="9" />
        <circle className="node" cx="34" cy="274" r="9" />
        <path className="stop outcome" d="M281 149L299 167M299 149L281 167" />
        <g fontSize="16">
          <text x="24" y="17">Visitor</text>
          <text x="54" y="98">CloudFront</text>
          <text x="54" y="198">WAF</text>
          <text x="54" y="229">Lambda</text>
          <text x="54" y="279">DynamoDB</text>
          <text className="outcome" x="270" y="164" textAnchor="end">Blocked</text>
        </g>
        <g fontSize="15">
          <text className="soft" x="302" y="22" textAnchor="end">Skipping CloudFront</text>
          <text className="soft" x="54" y="117">adds a secret</text>
          <text className="soft" x="98" y="198">checks the secret</text>
          <text className="soft" x="122" y="229">checks it again</text>
          <text className="soft" x="148" y="279">stores the ticket</text>
        </g>
      </svg>
    </div>
  );
}
