"use client";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-6xl font-bold text-center mb-8 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          AetherPoll
        </h1>
        <p className="text-2xl text-center mb-12">
          Survey in the Aether
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          <div className="glass rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Privacy-First</h3>
            <p className="text-sm opacity-80">Encrypted answers on-chain</p>
          </div>
          <div className="glass rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Tamper-Proof</h3>
            <p className="text-sm opacity-80">Immutable blockchain records</p>
          </div>
          <div className="glass rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Decentralized</h3>
            <p className="text-sm opacity-80">No third-party dependencies</p>
          </div>
          <div className="glass rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">Verifiable</h3>
            <p className="text-sm opacity-80">Transparent statistics</p>
          </div>
        </div>
        
        <div className="flex justify-center mt-12">
          <button className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-lg transition-all duration-200 shadow-lg">
            Get Started
          </button>
        </div>
      </div>
    </main>
  );
}

