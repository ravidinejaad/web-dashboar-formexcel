import { HeaderNavbar } from './components/HeaderNavbar';
import { InputForm } from './components/InputForm';
import { DataTable } from './components/DataTable';

function App() {
  return (
    <div className="min-h-screen bg-[#f8fafc] w-full selection:bg-primary/20 text-slate-800 font-sans">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col">
        {/* Header Navigation */}
        <HeaderNavbar />

        {/* Main Dashboard Content */}
        <main className="flex-1 flex flex-col gap-6 lg:flex-row pb-12 items-start">

          {/* Data Input Form - Left side on desktop, stacked on mobile */}
          <div className="w-full lg:w-[400px] xl:w-[440px] shrink-0">
            <div className="glass rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-soft border border-white/40 sticky top-6">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>

              <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
                <span className="w-2 h-6 rounded-full bg-primary inline-block shrink-0"></span>
                Formulir Data Jamaah Umroh
              </h2>

              <InputForm />
            </div>
          </div>

          {/* Data Table - Right side, takes remaining space */}
          <div className="flex-1 w-full min-w-0">
            <div className="glass rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-soft border border-white/40 mb-10 w-full">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/30 via-indigo-500/30 to-purple-500/30"></div>

              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2 h-6 rounded-full bg-indigo-500 inline-block"></span>
                  Data Jamaah Umroh
                </h2>
              </div>

              <DataTable />
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}

export default App
