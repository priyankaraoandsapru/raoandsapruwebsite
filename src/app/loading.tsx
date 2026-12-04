import { ReelLoader } from "@/components/ReelLoader";

export default function Loading() {
  return (
    <div className="container page-top section" aria-busy="true" style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
      <ReelLoader />
    </div>
  );
}
