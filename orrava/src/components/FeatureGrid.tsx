const features = [
  { icon: "🎤", title: "Voice AI", desc: "Natural speech" },
  { icon: "👁️", title: "Vision AI", desc: "Image analysis" },
  { icon: "⚡", title: "Real-time", desc: "Instant responses" },
  { icon: "🌍", title: "Global", desc: "Location aware" }
];

export default function FeatureGrid() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {features.map((feature, i) => (
        <div key={i} className="text-center space-y-2 p-3 rounded-xl hover:bg-white/50 transition-all">
          <div className="text-2xl">{feature.icon}</div>
          <div className="text-sm font-medium text-gray-700">{feature.title}</div>
          <div className="text-xs text-gray-500">{feature.desc}</div>
        </div>
      ))}
    </div>
  );
}
