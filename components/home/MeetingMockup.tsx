import {
  Check,
  ChevronDown,
  Ellipsis,
  List,
  MessageCircle,
  Mic,
  Phone,
  SquareArrowUp,
  Users,
  Video,
} from "lucide-react";

const participants = [1, 2, 3, 4].map((n) => `/Home/hero/participant-${n}.webp`);

const styles = `
  /* ---- Meeting mockup: 1u = 1px at the 654px design width ---- */
  .pch-mock-wrap { container-type: inline-size; }
  .pch-mock {
    --u: calc(100cqw / 654);
    position: relative;
    overflow: hidden;
    border: 1px solid #7c82dc;
    border-radius: calc(16 * var(--u));
    background: #0d1130;
    color: #fff;
    box-shadow: 0 0 40px rgba(86,88,220,.35);
    padding-bottom: calc(10 * var(--u));
  }
  .pch-mock svg { width: calc(20 * var(--u)); height: calc(20 * var(--u)); flex-shrink: 0; }
  .pch-mock-head { display: flex; align-items: center; height: calc(41 * var(--u)); padding: 0 calc(17 * var(--u)) 0 calc(26 * var(--u)); }
  .pch-mock-logo { width: calc(101 * var(--u)); height: auto; }
  .pch-mock-title { display: flex; align-items: center; gap: calc(6 * var(--u)); margin-left: calc(41 * var(--u)); font-size: calc(14 * var(--u)); font-weight: 500; white-space: nowrap; }
  .pch-mock-title svg { width: calc(16 * var(--u)); height: calc(16 * var(--u)); }
  .pch-mock-head-icons { display: flex; align-items: center; gap: calc(18 * var(--u)); margin-left: auto; }
  .pch-mock-head-icons i { width: 1px; height: calc(14 * var(--u)); background: rgba(255,255,255,.35); }
  .pch-mark { display: flex; align-items: center; justify-content: center; width: calc(25 * var(--u)); height: calc(25 * var(--u)); border-radius: calc(5 * var(--u)); background: #4a3fd0; flex-shrink: 0; }
  .pch-mark img { height: 62%; width: auto; }
  .pch-mock-body { display: flex; gap: calc(6 * var(--u)); padding-left: calc(9 * var(--u)); }
  .pch-mock-videos { flex: 1; min-width: 0; display: grid; grid-template-columns: 201fr 195fr; grid-template-rows: calc(127 * var(--u)) calc(110 * var(--u)); gap: calc(6 * var(--u)); }
  .pch-mock-videos img { width: 100%; height: 100%; object-fit: cover; border-radius: calc(8 * var(--u)); }
  .pch-mock-videos .pch-speaking { border: max(1.5px, calc(2 * var(--u))) solid #6f86ff; }
  .pch-mock-summary { width: calc(236 * var(--u)); min-height: calc(248 * var(--u)); padding: calc(10 * var(--u)) calc(12 * var(--u)); background: #f6f7fe; color: #11142d; border-radius: calc(10 * var(--u)) 0 0 calc(10 * var(--u)); }
  .pch-mock-summary-head { display: flex; align-items: center; gap: calc(10 * var(--u)); font-size: calc(15 * var(--u)); margin-bottom: calc(10 * var(--u)); }
  .pch-mock-summary-head strong { font-weight: 700; white-space: nowrap; }
  .pch-mock-summary-head svg { margin-left: auto; width: calc(17 * var(--u)); }
  .pch-mock-box { background: #fff; border-radius: calc(6 * var(--u)); overflow: hidden; box-shadow: 0 1px 4px rgba(30,35,90,.12); }
  .pch-mock-box + .pch-mock-box { margin-top: calc(9 * var(--u)); }
  .pch-mock-box p { display: flex; align-items: center; gap: calc(8 * var(--u)); height: calc(27 * var(--u)); padding: 0 calc(13 * var(--u)); background: #dce3fb; font-size: calc(13.5 * var(--u)); font-weight: 700; }
  .pch-mock-box p b { display: flex; align-items: center; justify-content: center; width: calc(15 * var(--u)); height: calc(15 * var(--u)); border-radius: calc(3 * var(--u)); background: #3457e8; color: #fff; }
  .pch-mock-box p svg { width: calc(11 * var(--u)); height: calc(11 * var(--u)); }
  .pch-mock-box ul { list-style: disc; padding: calc(5 * var(--u)) calc(8 * var(--u)) calc(7 * var(--u)) calc(27 * var(--u)); font-size: calc(12 * var(--u)); line-height: 1.25; }
  .pch-mock-bar { display: flex; align-items: center; justify-content: space-between; width: calc(438 * var(--u)); height: calc(34 * var(--u)); margin: calc(7 * var(--u)) 0 0 calc(18 * var(--u)); padding-left: calc(56 * var(--u)); border: 1px solid #34387a; border-radius: calc(6 * var(--u)); background: #1a1b4f; overflow: hidden; }
  .pch-mock-bar b { display: flex; align-items: center; justify-content: center; width: calc(35 * var(--u)); height: calc(25 * var(--u)); margin-right: calc(3 * var(--u)); border-radius: calc(5 * var(--u)); background: #e5484d; }
  .pch-mock-bar b svg { transform: rotate(135deg); width: calc(16 * var(--u)); height: calc(16 * var(--u)); }

  /* Phones: stack the summary under the videos so its text stays readable */
  @media (max-width: 639px) {
    .pch-mock { --u: calc(100cqw / 414); }
    .pch-mock-title { margin-left: calc(20 * var(--u)); }
    .pch-mock-head-icons { gap: calc(12 * var(--u)); }
    .pch-mock-body { flex-direction: column; padding-right: calc(9 * var(--u)); }
    .pch-mock-summary { width: 100%; min-height: 0; border-radius: calc(10 * var(--u)); }
    .pch-mock-bar { width: auto; margin-inline: calc(9 * var(--u)); padding-left: calc(20 * var(--u)); }
  }
`;

/** Decorative product illustration. Sizes use --u so it scales with its container. */
export default function MeetingMockup() {
  return (
    <div
      role="img"
      aria-label="Zoiko Sema video meeting with four participants and an AI meeting summary listing decisions and action items"
      className="pch-mock-wrap w-full"
    >
      <style href="meeting-mockup" precedence="medium">{styles}</style>
      <div className="pch-mock" aria-hidden="true">
        <div className="pch-mock-head">
          <img src="/Home/hero/sema-logo-white.webp" alt="" width={320} height={38} className="pch-mock-logo" />
          <span className="pch-mock-title">
            Strategy Sync <ChevronDown />
          </span>
          <span className="pch-mock-head-icons">
            <Users />
            <MessageCircle />
            <i />
            <b className="pch-mark">
              <img src="/Home/hero/sema-mark-white.webp" alt="" width={84} height={96} />
            </b>
          </span>
        </div>

        <div className="pch-mock-body">
          <div className="pch-mock-videos">
            {participants.map((src, i) => (
              <img key={src} src={src} alt="" className={i === 0 ? "pch-speaking" : undefined} />
            ))}
          </div>

          <div className="pch-mock-summary">
            <div className="pch-mock-summary-head">
              <b className="pch-mark">
                <img src="/Home/hero/sema-mark-white.webp" alt="" width={84} height={96} />
              </b>
              <strong>Meeting Summary</strong>
              <Ellipsis />
            </div>
            <div className="pch-mock-box">
              <p>
                <b><Check strokeWidth={3.5} /></b> Decisions
              </p>
              <ul>
                <li>Approve the Q2 product launch plan and timeline.</li>
              </ul>
            </div>
            <div className="pch-mock-box">
              <p>
                <b><List strokeWidth={3} /></b> Action Items
              </p>
              <ul>
                <li>Product: Finalize launch assets by Mar 15.</li>
                <li>Marketing: Prepare customer communication by Mar 18.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pch-mock-bar">
          <Mic />
          <Video />
          <SquareArrowUp />
          <Users />
          <MessageCircle />
          <Ellipsis />
          <b>
            <Phone fill="currentColor" strokeWidth={0} />
          </b>
        </div>
      </div>
    </div>
  );
}
