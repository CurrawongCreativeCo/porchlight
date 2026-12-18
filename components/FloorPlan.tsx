/**
 * The floor plan, copied verbatim from reference/index.html. Rooms are
 * <g class="r" data-r="id">; everything else is artwork. The generated stairs
 * and windows are computed exactly as the reference script does.
 */
import type { KeyboardEvent, Ref } from "react";

export type PlanRoom = { id: string; hasPhotos: boolean };

type Props = {
  rooms: Record<string, PlanRoom>;
  current: string;
  label: string;
  /** described on rooms without photos */
  noPhotoLabel: string;
  onPick: (id: string) => void;
  showRoute: boolean;
  route: string;
  dotRef: Ref<SVGCircleElement>;
};

/* ---------- generated artwork (the reference's IIFE) ---------- */
const STAIRS = (() => {
  let d = "";
  for (let x = 502; x <= 717; x += 15.3) d += `M${x} 32V84`;
  for (let y = 685; y <= 787; y += 14.5) d += `M495 ${y}H549`;
  return d;
})();
/** windows in vertical walls: [x, y, height] */
const V_WINDOWS: [number, number, number][] = [[257, 634, 54], [257, 778, 54], [257, 1048, 57], [257, 1322, 58], [770, 138, 59], [770, 385, 57], [770, 786, 64], [770, 990, 58], [770, 1180, 58], [490, 380, 60], [475, 992, 48], [475, 1232, 47], [551, 1120, 46]];
/** windows in horizontal walls: [x, y, length] */
const H_WINDOWS: [number, number, number][] = [[270, 457, 100], [405, 457, 45], [312, 1468, 112], [567, 1341, 55], [697, 1341, 55]];

function Windows() {
  return (
    <g>
      {V_WINDOWS.map(([x, y, h]) => (
        <g key={`v${x},${y}`}>
          <rect className="wn" x={x - 4.5} y={y} width="9" height={h} />
          <path className="th" d={`M${x} ${y}v${h}`} />
        </g>
      ))}
      {H_WINDOWS.map(([x, y, l]) => (
        <g key={`h${x},${y}`}>
          <rect className="wn" x={x} y={y - 4.5} width={l} height="9" />
          <path className="th" d={`M${x} ${y}h${l}`} />
        </g>
      ))}
    </g>
  );
}

export function FloorPlan({ rooms, current, label, noPhotoLabel, onPick, showRoute, route, dotRef }: Props) {
  /**
   * Props for a room group: keyboard-focusable button, honey when it has photos,
   * flame when selected. Its accessible name is its visible text (name and size).
   */
  const room = (id: string, extra = "") => {
    const r = rooms[id];
    const on = id === current;
    return {
      "data-r": id,
      className: ["r", extra, r?.hasPhotos ? "has" : "", on ? "on" : ""].filter(Boolean).join(" "),
      role: "button",
      tabIndex: 0,
      "aria-describedby": r?.hasPhotos ? undefined : "plan-no-photo",
      "aria-current": on ? ("true" as const) : undefined,
      onClick: () => onPick(id),
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(id);
        }
      },
    };
  };

  return (
    <svg viewBox="222 -105 586 1790" role="group" aria-label={label}>
      <desc id="plan-no-photo">{noPhotoLabel}</desc>
      <g id="art">
        <rect x="222" y="-105" width="586" height="1790" style={{ fill: "var(--lawn)" }} />
        <g {...room("rear", "gd")}><rect x="222" y="-105" width="586" height="128" /><text x="515" y="-30">Back garden</text></g>
        <g {...room("front", "gd")}><rect x="222" y="1500" width="586" height="185" /><text x="350" y="1600">Front</text></g>
        <path d="M500 1685L500 1560L775 1560L800 1685Z" style={{ fill: "var(--path)" }} className="art" />
        <g {...room("reardeck", "dk")}><rect x="257" y="28" width="233" height="429" /><text x="373" y="215">Back deck</text><text x="373" y="246">3.53 x 7.53 m</text><text x="373" y="274">lower level</text></g>
        <rect x="490" y="28" width="280" height="60" style={{ fill: "var(--deck)" }} className="art" />
        <g {...room("backliving")}><rect x="490" y="88" width="280" height="370" /><text x="630" y="250">Back living</text><text x="630" y="281">4.21 x 7.00 m</text></g>
        <g {...room("kitchen")}><path d="M490 458H770V653H553V787H490Z" /><text x="613" y="610">Kitchen</text><text x="613" y="638">4.21 x 3.20 m</text></g>
        <g {...room("pantry")}><rect x="553" y="653" width="217" height="77" /><text x="660" y="697">Pantry</text></g>
        <g {...room("dining")}><path d="M553 730H770V880H490V787H553Z" /><text x="657" y="829">Dining</text></g>
        <g {...room("living")}><rect x="480" y="880" width="290" height="218" /><text x="628" y="982">Front living</text><text x="628" y="1013">4.3 x 3.6 m</text></g>
        <g {...room("hall")}><rect x="480" y="1098" width="67" height="243" /><text transform="translate(522 1225) rotate(-90)">Hall</text></g>
        <g {...room("bath")}><rect x="257" y="457" width="233" height="155" /><text x="345" y="548">Ensuite</text></g>
        <g {...room("bed4")}><rect x="257" y="612" width="233" height="256" /><text x="373" y="722">Main bedroom</text><text x="373" y="753">3.44 x 4.00 m</text></g>
        <g {...room("ensuite")}><rect x="257" y="868" width="233" height="95" /><text x="395" y="926">Bathroom</text><text x="395" y="950" style={{ fontSize: 18 }}>3.3 x 1.4 m</text></g>
        <g {...room("bed2")}><rect x="257" y="963" width="223" height="240" /><text x="369" y="1075">Bedroom 2</text><text x="369" y="1106">3.3 x 3.8 m</text></g>
        <g {...room("bed1")}><rect x="257" y="1203" width="223" height="265" /><text x="369" y="1320">Bedroom 1</text><text x="369" y="1351">3.3 x 4.0 m</text></g>
        <g {...room("bed3")}><rect x="547" y="1098" width="223" height="243" /><text x="659" y="1192">Bedroom 3</text><text x="659" y="1223">3.1 x 3.9 m</text></g>
        <g {...room("frontdeck", "dk")}><rect x="480" y="1341" width="294" height="153" /><text x="628" y="1407">Front deck</text><text x="628" y="1438">4.4 x 2.0 m</text></g>
        <g className="art">
          <path className="wl" d="M257 28H770V1341M770 1341H480M257 457V1468H480V963L490 955V88H712M257 457H490M257 612H490M257 868H490M257 963H482M257 1203H480M553 653H770M553 653V783M553 730H770M547 1098H770M547 1098V1341" />
          <path className="th" d="M254 28V457M259 28V457M480 1494H775V1345M480 1468V1494M480 1488H769V1345" />
          <path className="gap" d="M720 88H763M691 653H725M269 612H310M490 813V857M490 915V950M480 1128V1168M498 1341H540" />
          <path className="th" d="M758 88V125A38 38 0 0 1 720 88M725 653V690A35 37 0 0 1 691 653M269 612V570A41 42 0 0 1 310 612M490 857H443A47 44 0 0 1 490 813M490 955H453A37 40 0 0 1 490 915M480 1168H435A45 40 0 0 1 480 1128M498 1341H540" />
          <path className="th" d={STAIRS} />
          <Windows />
          <path className="th" d="M575 474H641V572H575ZM582 499H603V542H582ZM727 469H766V649H727ZM727 511H766M727 549H766M727 594H766M734 599H761V631H734ZM593 657V712H766M555 761H766M259 506H378V461M454 608V525H486M461 535H481V557H461ZM461 576H481V598H461ZM324 872V959M267 878H324V958H267ZM267 878L324 958M324 878L267 958M405 873H448V897H405ZM411 877H443V893H411ZM342 872H368V881H342ZM475 477H486V505H475Z" />
          <g className="th"><rect x="267" y="467" width="103" height="34" rx="9" /><ellipse cx="457" cy="491" rx="14" ry="12" /><ellipse cx="355" cy="894" rx="12" ry="13" /><rect x="601" y="791" width="113" height="58" rx="7" /><path d="M617 791Q617 779 631 779Q646 779 646 791M665 791Q665 779 679 779Q693 779 693 791M617 849Q617 861 631 861Q646 861 646 849M665 849Q665 861 679 861Q693 861 693 849M601 807Q589 807 589 820Q589 833 601 833M714 807Q726 807 726 820Q726 833 714 833" /><circle cx="738" cy="522" r="5" /><circle cx="754" cy="522" r="5" /><circle cx="738" cy="538" r="5" /><circle cx="754" cy="538" r="5" /></g>
        </g>
      </g>
      <g className="art" style={showRoute ? undefined : { display: "none" }}>
        <path className="rt" d={route} />
        <circle className="dot" ref={dotRef} r="20" />
      </g>
    </svg>
  );
}
