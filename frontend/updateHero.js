const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, 'src', 'App.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Fix overall background back to a light premium look
appJs = appJs.replace(/className="min-h-screen bg-slate-900/g, 'className="min-h-screen bg-slate-50');

// 2. Extract and replace the entire Hero section carefully
const heroRegex = /\{\/\* Hero \*\/\}[\s\S]*?<\/section>/;

const stunningHero = `{/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 pb-16 pt-24 sm:pb-24 sm:pt-32 lg:pb-32 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-center bg-fixed opacity-40 mix-blend-color-dodge hover:scale-105 transition-transform duration-[20s]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-900/90"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 z-10 animate-fade-in">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-500/10 text-blue-300 font-semibold text-xs tracking-widest border border-blue-500/20 mb-5 shadow-sm">REIMAGINED DISCOVERY</span>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl drop-shadow-2xl">
              Find your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Dream</span> Car
            </h1>
            <p className="mt-5 text-lg text-slate-300 font-light leading-relaxed">
              Experience the future of automotive retail. Browse certified new and used cars with genuine pricing algorithms and ultra-modern transparency.
            </p>
          </div>
          
          <div className="mt-12 max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="inline-flex rounded-full bg-white/5 p-1.5 backdrop-blur-md border border-white/10 shadow-2xl">
                <button
                  type="button"
                  onClick={() => setListingTab("new")}
                  className={\`rounded-full px-8 py-2.5 text-sm font-bold tracking-wide transition-all duration-300 ease-out \${
                    listingTab === "new"
                      ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg scale-[1.02]"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }\`}
                >
                  New Cars
                </button>
                <button
                  type="button"
                  onClick={() => setListingTab("used")}
                  className={\`rounded-full px-8 py-2.5 text-sm font-bold tracking-wide transition-all duration-300 ease-out \${
                    listingTab === "used"
                      ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg scale-[1.02]"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }\`}
                >
                  Used Cars
                </button>
              </div>
            </div>

            <form
              onSubmit={runHeroSearch}
              className="relative flex items-center justify-between rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-2 transition-all duration-300 focus-within:bg-white/15 focus-within:border-cyan-400/50 hover:bg-white/15 hover:border-white/30 group"
            >
              <div className="pl-5">
                <svg className="w-5 h-5 text-cyan-300 group-focus-within:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  listingTab === "used"
                    ? "Search model, brand, fuel, or year..."
                    : "Search new cars..."
                }
                className="w-full bg-transparent border-none px-4 py-3 text-white placeholder-slate-400/80 outline-none placeholder:font-light tracking-wide text-lg"
              />
              <button
                type="submit"
                className="rounded-full bg-white text-slate-900 px-8 py-3 text-sm font-bold transition-all duration-300 hover:bg-cyan-50 hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] active:scale-95 hover:text-blue-600"
              >
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {[
                "By Budget",
                "By Brand",
                "By Body Type",
                "Advanced search",
              ].map((label) => (
                <button
                  key={label}
                  onClick={() => setActiveFilter(activeFilter === label ? "" : label)}
                  type="button"
                  className={\`rounded-full border px-5 py-2 text-xs font-semibold tracking-wider uppercase transition-all duration-300 hover:-translate-y-1 \${
                    activeFilter === label 
                      ? 'bg-cyan-400 text-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)] scale-105' 
                      : 'bg-white/5 border-white/20 text-slate-300 hover:bg-white/10 hover:border-white/40 hover:text-white'
                  }\`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>`;

appJs = appJs.replace(heroRegex, stunningHero);

// 3. Make some UI components match the new premium feel (optional, let's keep the main fix to the hero)
appJs = appJs.replace(/bg-\[\#2b333b\]/g, 'bg-slate-900'); // top dark bars to match Slate

fs.writeFileSync(appJsPath, appJs);
console.log('Hero section rebuilt for maximum aesthetic wow factor!');
