import LatticeLoader from "./LatticeLoader";
import "./WaitingForFiles.css";

// Output pane empty state (Parvitha picked the React Bits Lattice Loader, 24 Nov):
// calm "waiting for files" prompt shown until a skill run puts real output here.
export function WaitingForFiles({ dark }: { dark: boolean }) {
  return (
    <div className="wf-empty wf-lattice" style={{ marginTop: 32 }}>
      <LatticeLoader
        label="Waiting for files"
        status="working"
        pattern="ripple"
        color={dark ? "var(--blue)" : "var(--blue)"}
        cellSize={7}
        fontSize={15}
        showTimer={false}
      />
      <p>Upload files on the left and the skill steps and their output will show up in this pane.</p>
    </div>
  );
}
