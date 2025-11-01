export default function Home() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-3xl font-bold mb-4">Crest AI – Pipe Roundness Detection</h1>
      <p className="text-gray-600 max-w-xl mx-auto">
        This frontend connects to a Flask-based backend that detects roundness defects in pipes using a MobileNetV3 model.
      </p>
    </div>
  );
}
