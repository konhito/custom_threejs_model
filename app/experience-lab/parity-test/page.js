import ParityPreview from "../../../components/parity-test/ParityPreview";

export const metadata = {
  title: "Parity — Flower Angel Test",
  description: "A small animated 3D flower spirit preview for the AquaMundi experience.",
  robots: { index: false, follow: false },
};

export default function ParityTestPage() {
  return <ParityPreview />;
}
