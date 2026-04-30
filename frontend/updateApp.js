const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, 'src', 'App.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Remove Constants
appJs = appJs.replace(/const CITY_STORAGE_KEY[\s\S]*?(?=const API_BASE)/, '');
appJs = appJs.replace(/const CAR_IMAGES[\s\S]*?(?=\/\*\* Brand display)/, '');
appJs = appJs.replace(/const BODY_TYPES[\s\S]*?(?=\/\*\* Brand display)/, '');
appJs = appJs.replace(/\/\*\* Brand display[\s\S]*?(?=\/\*\* Unique Smart Car)/, '');
appJs = appJs.replace(/\/\*\* Curated listings[\s\S]*?(?=function carImageFor)/, '');

// 2. Add Imports
const imports = `import { CITY_STORAGE_KEY, INDIAN_CITIES, CAR_IMAGES, BODY_TYPES, BRAND_ENTRIES, FEATURED_CARS, NEW_CARS } from './data';\n`;
appJs = appJs.replace('import { useEffect, useMemo, useRef, useState, useId } from "react";\n', 'import { useEffect, useMemo, useRef, useState, useId } from "react";\n' + imports);

// 3. Add states
const stateTarget = `  const [search, setSearch] = useState("");
  const [listingTab, setListingTab] = useState("used");`;
const newStates = `  const [search, setSearch] = useState("");
  const [listingTab, setListingTab] = useState("used");
  const [activeBodyType, setActiveBodyType] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);`;

appJs = appJs.replace(stateTarget, newStates);

// 4. Change allListings & filteredCars
const allListingsTarget = `const allListings = useMemo(
    () => [...FEATURED_CARS, ...cars],
    [cars]
  );

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allListings;
    return allListings.filter((car) => {
      const blob = [
        car.title,
        car.brand,
        car.description,
        car.year,
        car.fuelType,
        car.kmDriven,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [allListings, search]);`;

const newFiltering = `const allListings = useMemo(() => {
    return listingTab === "new" ? NEW_CARS : [...FEATURED_CARS, ...cars];
  }, [cars, listingTab]);

  const filteredCars = useMemo(() => {
    let result = allListings;
    
    if (activeBodyType) {
      result = result.filter(c => c.bodyType === activeBodyType);
    }
    
    if (activeFilter === "By Budget") {
      result = [...result].sort((a,b) => a.price - b.price);
    } else if (activeFilter === "By Brand") {
      result = [...result].sort((a,b) => (a.brand || "").localeCompare(b.brand || ""));
    }

    const q = search.trim().toLowerCase();
    if (!q) return result;
    return result.filter((car) => {
      const blob = [
        car.title,
        car.brand,
        car.description,
        car.year,
        car.fuelType,
        car.kmDriven,
        car.bodyType
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [allListings, search, activeBodyType, activeFilter]);
  
  const closeModal = () => setSelectedCar(null);`;

appJs = appJs.replace(allListingsTarget, newFiltering);

// 5. Shop by body type buttons active state handling
const bodyTypeTarget = `className="min-w-[130px] flex-shrink-0 rounded-xl border border-gray-100 bg-gradient-to-b from-gray-50 to-white p-4 text-left shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-dekho/40 hover:shadow-lg active:scale-[0.98]"`;
const bodyTypeNew = `onClick={() => setActiveBodyType(activeBodyType === b.label ? "" : b.label)}
                className={\`min-w-[130px] flex-shrink-0 rounded-xl border border-gray-100 bg-gradient-to-b from-gray-50 to-white p-4 text-left shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-dekho/40 hover:shadow-lg active:scale-[0.98] \${activeBodyType === b.label ? 'ring-2 ring-dekho shadow-xl bg-blue-50' : ''}\`}`;
appJs = appJs.replace(bodyTypeTarget, bodyTypeNew);

// 6. Quick Filters click handlers
const quickFiltersTarget = `type="button"
                className="rounded-full border border-gray-200 bg-white px-4 py-1.5 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-dekho hover:text-dekho hover:shadow-md active:scale-[0.97]"`;
const quickFiltersNew = `onClick={() => setActiveFilter(activeFilter === label ? "" : label)}
                type="button"
                className={\`rounded-full border border-gray-200 bg-white px-4 py-1.5 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-dekho hover:text-dekho hover:shadow-md active:scale-[0.97] \${activeFilter === label ? 'bg-dekho text-dekho ring-1 ring-dekho shadow-md font-bold' : ''}\`}`;
appJs = appJs.replace(quickFiltersTarget, quickFiltersNew);

// 7. Simplify new cars grid to use the main filteredCars mapping
// Find the block: {listingTab === "new" ? ( ... ) : ( <div ... > {filteredCars.map...} </div> )}
const renderListingTarget = /\{listingTab === "new" \? \([\s\S]*?\) : \([\s\S]*?<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">/;
appJs = appJs.replace(renderListingTarget, `<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">`);

// Now since I removed `{listingTab === "new" ? ( ... ) : ( <div...>`, I need to remove the trailing `)}` for that ternary.
// Let's replace the ending of the section:
//           </div>
//         )}
//
//         {listingTab === "used" && filteredCars.length === 0 && (
appJs = appJs.replace(`          </div>\n        )}\n\n        {listingTab === "used" && filteredCars.length === 0 && (`, `          </div>\n\n        {listingTab === "used" && filteredCars.length === 0 && (`);

// 8. "View details" button functionality
const viewDetailsTarget = `<button
                      type="button"
                      className="flex-1 rounded-md border-2 border-dekho py-2 text-center text-sm font-semibold text-dekho transition-colors duration-200 hover:bg-dekho-muted active:scale-[0.98]"
                    >
                      View details
                    </button>`;
const viewDetailsNew = `<button
                      type="button"
                      onClick={() => setSelectedCar(car)}
                      className="flex-1 rounded-md border-2 border-dekho py-2 text-center text-sm font-semibold text-dekho transition-colors duration-200 hover:bg-dekho-muted active:scale-[0.98]"
                    >
                      View details
                    </button>`;
appJs = appJs.replace(viewDetailsTarget, viewDetailsNew);

// 9. Add Modal Component HTML right before the final </div> in App return
const modalHtml = `
      {/* Detail Modal */}
      {selectedCar && (
        <div className="fixed inset-0 z-[70] flex animate-fade-in items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center">
            <div className="w-full max-w-2xl overflow-hidden animate-modal-content rounded-2xl bg-white shadow-2xl relative max-h-[90vh] flex flex-col">
              <button 
                onClick={closeModal}
                className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-all"
              >×</button>
              <div className="w-full h-64 bg-gray-200 relative shrink-0">
                  <img src={listingImage(selectedCar)} alt={selectedCar.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-5 pt-20">
                     <h2 className="text-2xl font-bold text-white">{selectedCar.title}</h2>
                     <p className="text-white/80">{selectedCar.brand}  •  {selectedCar.bodyType || 'Unknown Body Type'}</p>
                  </div>
              </div>
              <div className="p-6 overflow-y-auto">
                 <div className="flex justify-between items-center border-b pb-4 mb-4 border-gray-100">
                    <div>
                       <p className="text-3xl font-bold text-dekho">{formatPriceDisplay(selectedCar.price)}</p>
                       <p className="text-sm text-gray-500">Genuine Price</p>
                    </div>
                    {listingTab === "used" && selectedCar.year && (
                       <div className="text-right">
                          <p className="text-lg font-bold text-gray-800">{new Date().getFullYear() - selectedCar.year} Years Old</p>
                          <p className="text-sm text-gray-500">Since {selectedCar.year}</p>
                       </div>
                    )}
                 </div>
                 
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 p-3 rounded-lg text-center shadow-inner">
                       <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Fuel Type</p>
                       <p className="font-semibold">{selectedCar.fuelType}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg text-center shadow-inner">
                       <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Run</p>
                       <p className="font-semibold">{selectedCar.kmDriven ? Number(selectedCar.kmDriven).toLocaleString('en-IN') + ' km' : '0 km'}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg text-center shadow-inner">
                       <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Mileage</p>
                       <p className="font-semibold">{selectedCar.mileage ? selectedCar.mileage + (selectedCar.fuelType==='Electric'?'':' km/l') : 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg text-center shadow-inner">
                       <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Transmission</p>
                       <p className="font-semibold">{selectedCar.description?.toLowerCase().includes('at') || selectedCar.description?.toLowerCase().includes('amt') || selectedCar.title?.toLowerCase().includes('amt') || selectedCar.title?.toLowerCase().includes('at') ? 'Automatic' : 'Manual'}</p>
                    </div>
                 </div>

                 {selectedCar.features && selectedCar.features.length > 0 && (
                   <div className="mb-6">
                     <h3 className="font-bold text-gray-800 mb-3">Key Features</h3>
                     <div className="flex flex-wrap gap-2">
                       {selectedCar.features.map(f => (
                         <span key={f} className="bg-blue-50 text-dekho text-sm px-3 py-1 rounded-full font-medium border border-blue-100">{f}</span>
                       ))}
                     </div>
                   </div>
                 )}

                 <div>
                    <h3 className="font-bold text-gray-800 mb-2">Seller Remarks</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{selectedCar.description || 'No additional remarks from the seller.'}</p>
                 </div>
              </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default App;`;

appJs = appJs.replace(/\s*<\/div>\n\s*\);\n\}\n\nexport default App;/g, modalHtml);

// 10. Improve hero background
// By mutating the className of `<div className="min-h-screen bg-[#f4f6f8]` to use tailwind directives or a custom class `bg-car-pattern`
appJs = appJs.replace(/<div className="min-h-screen bg-\[\#f4f6f8\]/g, `<div className="min-h-screen bg-slate-900 `);
appJs = appJs.replace(/<section className="border-b border-gray-200 bg-white transition-colors duration-300">/g, `<section className="border-b border-white/10 bg-slate-800 relative overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
        <div className="relative">`);

// Closing the newly introduced `div className="relative"`
appJs = appJs.replace(/<\/section>/g, `</div></section>`);

// Fix text colors in hero section
appJs = appJs.replace(/<h1 className="text-center text-2xl font-bold text-dekho-dark transition-opacity duration-500 sm:text-3xl md:text-4xl">/, `<h1 className="text-center text-2xl font-bold text-white drop-shadow-md transition-opacity duration-500 sm:text-3xl md:text-4xl">`);
appJs = appJs.replace(/<span className="w-full text-center text-gray-500 mb-1">/, `<span className="w-full text-center text-white/80 mb-2">`);
appJs = appJs.replace(/text-gray-600 hover:text-dekho-dark/g, `text-gray-400 hover:text-white`);

fs.writeFileSync(appJsPath, appJs);
console.log('App.js successfully patched!');
