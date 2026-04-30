const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, 'src', 'App.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// It replaced all </section> with </div></section>.
// I only wanted to close the div added in the hero section.
// So let's revert all </div></section> to </section>
appJs = appJs.replace(/<\/div><\/section>/g, '</section>');

// Now add the </div> correctly ONLY right before the </section> of the hero section.
// The hero section ends just before {/* Body type strip */}
appJs = appJs.replace(/(?=<\!-- Body type strip -->)/, ''); // wait, it's {/* Body type strip */}
appJs = appJs.replace(/<\/section>\s*\{\/\* Body type strip \*\/\}/, '</div>\n      </section>\n\n      {/* Body type strip */}');

fs.writeFileSync(appJsPath, appJs);
console.log('Fixed div nesting!');
