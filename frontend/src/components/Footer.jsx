export default function Footer() {
  return (
    <footer className="border-t border-border mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center text-[10px] font-bold text-white">
            CC
          </div>
          <span className="text-sm text-text-secondary">Creator Coin</span>
        </div>
        <p className="text-xs text-text-secondary">
          Built on Ethereum · © {new Date().getFullYear()} Creator Coin
        </p>
      </div>
    </footer>
  );
}
