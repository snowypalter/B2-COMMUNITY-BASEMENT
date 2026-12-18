import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kendala saat memuat data aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0B0E] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#141419] border border-white/10 rounded-xl p-8 text-center">
            <img
              src="/b2-logo.png"
              alt="Logo B2 Minisoccer"
              className="w-16 h-16 mx-auto mb-4 rounded-full object-cover"
            />
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white mb-2">
              Koneksi Data Terganggu
            </h2>
            <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
              Sistem mengalami kendala saat menyinkronkan data dengan server. Silakan muat ulang halaman.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
