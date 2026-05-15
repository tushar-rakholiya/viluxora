export function AuthOAuthDivider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center" aria-hidden>
          <div className="w-full border-t border-[#3f3558]/15" />
      </div>
      <div className="relative flex justify-center text-xs uppercase tracking-wider">
        <span className="bg-white/80 px-3 text-[#3f3558]/55 backdrop-blur-sm">or</span>
      </div>
    </div>
  );
}
