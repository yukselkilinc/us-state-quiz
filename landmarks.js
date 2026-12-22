// Landmarks by state, for the Landmark quiz and the Landmarks page.
// One per line: kind|name|city. Kind: N = nature and parks, H = history and monuments, A = attractions and city icons.
// A city starting with "~" means the place is outside city limits (or spread over a wide area): it is the nearest town.
const LANDMARK_DATA={
AL:`H|Edmund Pettus Bridge|Selma
H|Birmingham Civil Rights Institute|Birmingham
H|16th Street Baptist Church|Birmingham
H|Vulcan Statue|Birmingham
H|Rosa Parks Museum|Montgomery
H|National Memorial for Peace and Justice|Montgomery
H|Dexter Avenue King Memorial Baptist Church|Montgomery
H|Tuskegee Airmen National Historic Site|Tuskegee
H|Ivy Green (Helen Keller's birthplace)|Tuscumbia
A|U.S. Space & Rocket Center|Huntsville
A|USS Alabama Battleship Memorial Park|Mobile
A|Bellingrath Gardens|~Theodore
A|Talladega Superspeedway|~Lincoln
A|Bryant-Denny Stadium|Tuscaloosa
N|Little River Canyon National Preserve|~Fort Payne
N|Russell Cave National Monument|~Bridgeport
N|Cheaha State Park|~Delta
N|Gulf State Park|Gulf Shores`,
AK:`N|Denali National Park|~Healy
N|Glacier Bay National Park|~Gustavus
N|Kenai Fjords National Park|~Seward
N|Katmai National Park|~King Salmon
N|Wrangell-St. Elias National Park|~Copper Center
N|Gates of the Arctic National Park|~Bettles
N|Kobuk Valley National Park|~Kotzebue
N|Lake Clark National Park|~Port Alsworth
N|Mendenhall Glacier|Juneau
N|Tracy Arm Fjord|~Juneau
N|Matanuska Glacier|~Sutton
H|Sitka National Historical Park|Sitka
H|Klondike Gold Rush National Historical Park|Skagway
H|Totem Bight State Historical Park|Ketchikan
A|Creek Street|Ketchikan
A|Alaska Native Heritage Center|Anchorage
A|Santa Claus House|North Pole`,
AZ:`N|Grand Canyon National Park|~Grand Canyon Village
N|Petrified Forest National Park|~Holbrook
N|Saguaro National Park|Tucson
N|Monument Valley|~Kayenta
N|Antelope Canyon|~Page
N|Horseshoe Bend|~Page
N|Cathedral Rock|~Sedona
N|Havasu Falls|~Supai
N|Meteor Crater|~Winslow
N|Chiricahua National Monument|~Willcox
H|Montezuma Castle National Monument|~Camp Verde
H|Canyon de Chelly National Monument|~Chinle
H|Mission San Xavier del Bac|~Tucson
H|Tombstone Historic District|Tombstone
H|Taliesin West|Scottsdale
A|London Bridge|Lake Havasu City
A|Lowell Observatory|Flagstaff
A|Chapel of the Holy Cross|Sedona
A|Glen Canyon Dam|Page
A|Hoover Dam|~Boulder City, Nevada`,
AR:`N|Hot Springs National Park|Hot Springs
N|Buffalo National River|~Jasper
N|Blanchard Springs Caverns|~Mountain View
N|Crater of Diamonds State Park|Murfreesboro
N|Petit Jean State Park|~Morrilton
N|Pinnacle Mountain State Park|~Little Rock
H|Little Rock Central High School|Little Rock
H|William J. Clinton Presidential Library|Little Rock
H|Fort Smith National Historic Site|Fort Smith
H|Pea Ridge National Military Park|~Garfield
H|Plum Bayou Mounds (formerly Toltec Mounds)|~Scott
A|Crystal Bridges Museum of American Art|Bentonville
A|Walmart Museum|Bentonville
A|Thorncrown Chapel|Eureka Springs
A|1886 Crescent Hotel|Eureka Springs
A|Christ of the Ozarks|Eureka Springs`,
CA:`N|Yosemite National Park|~Yosemite Village
N|Sequoia National Park|~Three Rivers
N|Kings Canyon National Park|~Grant Grove Village
N|Death Valley National Park|~Furnace Creek
N|Joshua Tree National Park|~Twentynine Palms
N|Redwood National and State Parks|~Orick
N|Lassen Volcanic National Park|~Mineral
N|Pinnacles National Park|~Soledad
N|Channel Islands National Park|~Ventura
N|Lake Tahoe|South Lake Tahoe
N|McWay Falls, Big Sur|~Big Sur
H|Alcatraz Island|San Francisco
H|Hearst Castle|~San Simeon
H|Mission San Juan Capistrano|San Juan Capistrano
H|Manzanar National Historic Site|~Independence
A|Golden Gate Bridge|San Francisco
A|Fisherman's Wharf|San Francisco
A|Lombard Street|San Francisco
A|Painted Ladies|San Francisco
A|Hollywood Sign|Los Angeles
A|Hollywood Walk of Fame|Los Angeles
A|Griffith Observatory|Los Angeles
A|Getty Center|Los Angeles
A|Walt Disney Concert Hall|Los Angeles
A|Dodger Stadium|Los Angeles
A|Santa Monica Pier|Santa Monica
A|Rodeo Drive|Beverly Hills
A|Disneyland|Anaheim
A|Universal Studios Hollywood|~Universal City
A|Balboa Park and San Diego Zoo|San Diego
A|USS Midway Museum|San Diego
A|Monterey Bay Aquarium|Monterey
A|Santa Cruz Beach Boardwalk|Santa Cruz
A|Rose Bowl|Pasadena
A|RMS Queen Mary|Long Beach
A|Winchester Mystery House|San Jose`,
CO:`N|Rocky Mountain National Park|~Estes Park
N|Mesa Verde National Park|~Mancos
N|Great Sand Dunes National Park|~Mosca
N|Black Canyon of the Gunnison National Park|~Montrose
N|Garden of the Gods|Colorado Springs
N|Pikes Peak|~Cascade
N|Maroon Bells|~Aspen
N|Dinosaur National Monument|~Dinosaur
N|Hanging Lake|~Glenwood Springs
H|U.S. Air Force Academy Cadet Chapel|~Colorado Springs
H|Molly Brown House Museum|Denver
H|Bent's Old Fort|~La Junta
A|Red Rocks Amphitheatre|~Morrison
A|Coors Field|Denver
A|16th Street (formerly the 16th Street Mall)|Denver
A|Royal Gorge Bridge|~Cañon City
A|The Stanley Hotel|Estes Park
A|Durango & Silverton Narrow Gauge Railroad|Durango
A|Four Corners Monument|~Teec Nos Pos, Arizona`,
CT:`H|Mark Twain House|Hartford
H|Harriet Beecher Stowe Center|Hartford
H|Old State House|Hartford
H|Gillette Castle|East Haddam
H|Nathan Hale Homestead|Coventry
A|Mystic Seaport Museum|~Mystic
A|Mystic Aquarium|~Mystic
A|Submarine Force Museum and USS Nautilus|Groton
A|Yale University Harkness Tower|New Haven
A|Peabody Museum of Natural History|New Haven
A|The Glass House|New Canaan
A|PEZ Visitor Center|Orange
A|Foxwoods Resort Casino|~Mashantucket
A|Mohegan Sun|~Uncasville
A|ESPN Headquarters|Bristol
A|Lake Compounce|Bristol
N|Dinosaur State Park|Rocky Hill
N|Sleeping Giant State Park|Hamden
N|Kent Falls State Park|Kent`,
DE:`H|First State National Historical Park (New Castle Court House)|New Castle
H|Old State House|Dover
H|John Dickinson Plantation|~Dover
H|Fort Delaware|Delaware City
H|Zwaanendael Museum|Lewes
A|Winterthur Museum and Gardens|~Winterthur
A|Nemours Estate|Wilmington
A|Hagley Museum (du Pont powder works)|~Wilmington
A|Rehoboth Beach Boardwalk|Rehoboth Beach
A|Dover Motor Speedway|Dover
A|Air Mobility Command Museum|~Dover
A|Johnson Victrola Museum|Dover
N|Cape Henlopen State Park|Lewes
N|Bombay Hook National Wildlife Refuge|~Smyrna`,
FL:`A|Walt Disney World|Bay Lake
A|Universal Orlando Resort|Orlando
A|SeaWorld Orlando|Orlando
A|Busch Gardens Tampa Bay|Tampa
A|LEGOLAND Florida|Winter Haven
A|Kennedy Space Center Visitor Complex|~Merritt Island
A|Daytona International Speedway|Daytona Beach
A|Art Deco Historic District, South Beach|Miami Beach
A|Wynwood Walls|Miami
A|Salvador Dalí Museum|St. Petersburg
A|Sunshine Skyway Bridge|~St. Petersburg
A|Seven Mile Bridge|Marathon
A|Southernmost Point Buoy|Key West
H|Castillo de San Marcos|St. Augustine
H|Ernest Hemingway Home|Key West
H|Vizcaya Museum and Gardens|Miami
H|Ca' d'Zan (Ringling Museum)|Sarasota
H|Bok Tower Gardens|Lake Wales
N|Everglades National Park|~Homestead
N|Biscayne National Park|~Homestead
N|Dry Tortugas National Park|~Key West
N|John Pennekamp Coral Reef State Park|Key Largo`,
GA:`N|Stone Mountain Park|Stone Mountain
N|Okefenokee Swamp|~Folkston
N|Tallulah Gorge|Tallulah Falls
N|Amicalola Falls|~Dawsonville
N|Cumberland Island National Seashore|~St. Marys
N|Providence Canyon|~Lumpkin
H|Martin Luther King Jr. National Historical Park|Atlanta
H|Jimmy Carter National Historical Park|Plains
H|Ocmulgee Mounds|Macon
H|Fort Pulaski National Monument|~Savannah
H|Andersonville National Historic Site|~Andersonville
H|Forsyth Park Fountain|Savannah
H|Little White House|Warm Springs
A|Georgia Aquarium|Atlanta
A|World of Coca-Cola|Atlanta
A|Centennial Olympic Park|Atlanta
A|Mercedes-Benz Stadium|Atlanta
A|Fox Theatre|Atlanta
A|Augusta National Golf Club|Augusta
A|Helen Alpine Village|Helen`,
HI:`N|Hawaiʻi Volcanoes National Park|~Volcano
N|Haleakalā National Park|~Kula
N|Diamond Head|Honolulu
N|Waikīkī Beach|Honolulu
N|Hanauma Bay|Honolulu
N|Nā Pali Coast|~Hanalei
N|Waimea Canyon|~Waimea
N|ʻAkaka Falls|~Honomū
N|Road to Hāna|~Hāna
N|Mauna Kea Observatories|~Hilo
H|Pearl Harbor and USS Arizona Memorial|~Honolulu
H|ʻIolani Palace|Honolulu
H|King Kamehameha Statue|Honolulu
H|Puʻuhonua o Hōnaunau|~Hōnaunau
H|Lahaina Banyan Tree|Lahaina
A|Polynesian Cultural Center|Lāʻie
A|Dole Plantation|~Wahiawā
A|Byodo-In Temple|Kāneʻohe`,
ID:`N|Shoshone Falls|Twin Falls
N|Craters of the Moon National Monument|~Arco
N|Sawtooth Mountains|~Stanley
N|Hells Canyon|~Riggins
N|Lake Coeur d'Alene|Coeur d'Alene
N|Bruneau Dunes State Park|~Bruneau
N|Mesa Falls|~Ashton
H|Old Idaho Penitentiary|Boise
H|Basque Block|Boise
H|Minidoka National Historic Site|~Jerome
H|Nez Perce National Historical Park|~Lapwai
H|Cataldo Mission|~Cataldo
A|Perrine Bridge|Twin Falls
A|Sun Valley Resort|Sun Valley
A|Idaho Potato Museum|Blackfoot
A|Boise State's blue turf (Albertsons Stadium)|Boise
A|EBR-I Atomic Museum|~Arco
A|Silverwood Theme Park|Athol`,
IL:`A|Willis Tower|Chicago
A|Cloud Gate (The Bean)|Chicago
A|Navy Pier|Chicago
A|Wrigley Field|Chicago
A|Magnificent Mile|Chicago
A|Art Institute of Chicago|Chicago
A|Field Museum|Chicago
A|Shedd Aquarium|Chicago
A|Adler Planetarium|Chicago
A|Buckingham Fountain|Chicago
A|Chicago Water Tower|Chicago
A|Superman Statue|Metropolis
A|World's Largest Catsup Bottle|Collinsville
H|Lincoln Home National Historic Site|Springfield
H|Lincoln's Tomb|Springfield
H|Abraham Lincoln Presidential Library and Museum|Springfield
H|Cahokia Mounds|Collinsville
H|Frank Lloyd Wright Home and Studio|Oak Park
H|Ulysses S. Grant Home|Galena
N|Starved Rock State Park|~Utica
N|Garden of the Gods, Shawnee National Forest|~Herod`,
IN:`A|Indianapolis Motor Speedway|Speedway
A|Children's Museum of Indianapolis|Indianapolis
A|Lucas Oil Stadium|Indianapolis
A|Holiday World|Santa Claus
A|Notre Dame Golden Dome|~Notre Dame
A|Studebaker National Museum|South Bend
A|West Baden Springs Hotel|West Baden Springs
A|Columbus modern architecture (Miller House)|Columbus
H|Soldiers and Sailors Monument|Indianapolis
H|Lincoln Boyhood National Memorial|~Lincoln City
H|George Rogers Clark National Historical Park|Vincennes
H|Conner Prairie|Fishers
H|Levi Coffin House|Fountain City
N|Indiana Dunes National Park|~Porter
N|Brown County State Park|~Nashville
N|Marengo Cave|Marengo
N|Turkey Run State Park|~Marshall`,
IA:`A|Field of Dreams Movie Site|Dyersville
A|American Gothic House|Eldon
A|Bridges of Madison County|~Winterset
A|John Wayne Birthplace Museum|Winterset
A|Surf Ballroom|Clear Lake
A|Fenelon Place Elevator|Dubuque
A|National Mississippi River Museum|Dubuque
A|Amana Colonies|~Amana
A|World's Largest Truckstop (Iowa 80)|Walcott
A|Adventureland|Altoona
H|Iowa State Capitol|Des Moines
H|Herbert Hoover National Historic Site|West Branch
H|Villisca Ax Murder House|Villisca
H|Grotto of the Redemption|West Bend
N|Effigy Mounds National Monument|~Harpers Ferry
N|Maquoketa Caves State Park|~Maquoketa
N|Loess Hills|~Moorhead`,
KS:`N|Monument Rocks|~Oakley
N|Tallgrass Prairie National Preserve|~Strong City
N|Little Jerusalem Badlands State Park|~Oakley
H|Brown v. Board of Education National Historical Park|Topeka
H|Dwight D. Eisenhower Presidential Library|Abilene
H|Fort Larned National Historic Site|~Larned
H|Fort Scott National Historic Site|Fort Scott
H|Nicodemus National Historic Site|~Nicodemus
H|Boot Hill Museum|Dodge City
A|Cosmosphere|Hutchinson
A|Strataca Underground Salt Museum|Hutchinson
A|Keeper of the Plains|Wichita
A|Big Well|Greensburg
A|World's Largest Ball of Twine|Cawker City
A|Dorothy's House and Land of Oz|Liberal
A|Kansas Speedway|Kansas City`,
KY:`N|Mammoth Cave National Park|~Mammoth Cave
N|Cumberland Falls|~Corbin
N|Red River Gorge|~Slade
N|Cumberland Gap National Historical Park|Middlesboro
A|Churchill Downs|Louisville
A|Louisville Slugger Museum & Factory|Louisville
A|Muhammad Ali Center|Louisville
A|Kentucky Horse Park|~Lexington
A|Keeneland|Lexington
A|National Corvette Museum|Bowling Green
A|Ark Encounter|Williamstown
A|Harland Sanders Café and Museum|Corbin
A|Buffalo Trace Distillery|Frankfort
H|Abraham Lincoln Birthplace National Historical Park|~Hodgenville
H|My Old Kentucky Home|Bardstown
H|U.S. Bullion Depository|Fort Knox
H|Shaker Village of Pleasant Hill|~Harrodsburg`,
LA:`A|French Quarter and Bourbon Street|New Orleans
A|Jackson Square|New Orleans
A|St. Charles Streetcar Line|New Orleans
A|Caesars Superdome|New Orleans
A|National WWII Museum|New Orleans
A|Café Du Monde|New Orleans
A|Lake Pontchartrain Causeway|Metairie
A|Tabasco Factory|~Avery Island
H|St. Louis Cathedral|New Orleans
H|St. Louis Cemetery No. 1|New Orleans
H|Oak Alley Plantation|~Vacherie
H|Whitney Plantation|~Edgard
H|Poverty Point World Heritage Site|~Pioneer
H|Old State Capitol|Baton Rouge
H|USS Kidd Veterans Museum|Baton Rouge
N|Atchafalaya Basin|~Henderson
N|Jean Lafitte National Historical Park|~Marrero`,
ME:`N|Acadia National Park|Bar Harbor
N|Cadillac Mountain|Bar Harbor
N|Mount Katahdin|~Millinocket
N|Quoddy Head Lighthouse|Lubec
N|Moosehead Lake|Greenville
N|Old Orchard Beach Pier|Old Orchard Beach
H|Portland Head Light|Cape Elizabeth
H|Fort Knox State Historic Site|Prospect
H|Wadsworth-Longfellow House|Portland
H|Victoria Mansion|Portland
A|Nubble Lighthouse|York
A|L.L.Bean Flagship Store and Giant Boot|Freeport
A|Paul Bunyan Statue|Bangor
A|Stephen King House|Bangor
A|Penobscot Narrows Observatory|Prospect
A|Dock Square|Kennebunkport`,
MD:`H|Fort McHenry|Baltimore
H|Antietam National Battlefield|~Sharpsburg
H|Maryland State House|Annapolis
H|U.S. Naval Academy|Annapolis
H|Harriet Tubman Underground Railroad National Historical Park|~Church Creek
H|Clara Barton National Historic Site|~Glen Echo
H|Historic St. Mary's City|~St. Mary's City
A|Inner Harbor|Baltimore
A|National Aquarium|Baltimore
A|Oriole Park at Camden Yards|Baltimore
A|Edgar Allan Poe House|Baltimore
A|USS Constellation|Baltimore
A|Ocean City Boardwalk|Ocean City
A|National Harbor|~National Harbor
A|NASA Goddard Visitor Center|~Greenbelt
N|Assateague Island National Seashore|~Berlin
N|Great Falls, C&O Canal|~Potomac
N|Catoctin Mountain Park|Thurmont`,
MA:`H|Freedom Trail|Boston
H|Faneuil Hall|Boston
H|Paul Revere House|Boston
H|Old North Church|Boston
H|USS Constitution|Boston
H|Bunker Hill Monument|Boston
H|Plymouth Rock|Plymouth
H|Minute Man National Historical Park|Concord
H|Salem Witch Museum|Salem
H|The House of the Seven Gables|Salem
A|Fenway Park|Boston
A|Boston Common and Public Garden|Boston
A|Harvard Yard|Cambridge
A|MIT Great Dome|Cambridge
A|Naismith Basketball Hall of Fame|Springfield
A|Norman Rockwell Museum|~Stockbridge
A|Gillette Stadium|Foxborough
N|Walden Pond|Concord
N|Cape Cod National Seashore|~Wellfleet
N|Mount Greylock|~Adams`,
MI:`N|Isle Royale National Park|~Houghton
N|Pictured Rocks National Lakeshore|~Munising
N|Sleeping Bear Dunes National Lakeshore|~Empire
N|Tahquamenon Falls|~Paradise
N|Porcupine Mountains|~Ontonagon
A|Mackinac Bridge|Mackinaw City
A|Grand Hotel|Mackinac Island
A|The Henry Ford Museum and Greenfield Village|Dearborn
A|Motown Museum|Detroit
A|Renaissance Center|Detroit
A|Comerica Park|Detroit
A|Michigan Stadium (The Big House)|Ann Arbor
A|Frederik Meijer Gardens|~Grand Rapids
A|Bronner's Christmas Wonderland|Frankenmuth
H|Fort Mackinac|Mackinac Island
H|Soo Locks|Sault Ste. Marie
H|Gerald R. Ford Presidential Museum|Grand Rapids`,
MN:`A|Mall of America|Bloomington
A|Spoonbridge and Cherry|Minneapolis
A|Stone Arch Bridge|Minneapolis
A|U.S. Bank Stadium|Minneapolis
A|Paisley Park|Chanhassen
A|Aerial Lift Bridge|Duluth
A|SPAM Museum|Austin
A|Paul Bunyan and Babe the Blue Ox|Bemidji
A|Jolly Green Giant Statue|Blue Earth
H|Cathedral of Saint Paul|St. Paul
H|Fort Snelling|~St. Paul
H|Split Rock Lighthouse|~Two Harbors
H|Mayo Clinic Plummer Building|Rochester
H|Pipestone National Monument|Pipestone
N|Voyageurs National Park|~International Falls
N|Itasca State Park (source of the Mississippi)|~Park Rapids
N|Minnehaha Falls|Minneapolis
N|Boundary Waters Canoe Area|~Ely`,
MS:`H|Vicksburg National Military Park|Vicksburg
H|Elvis Presley Birthplace|Tupelo
H|Mississippi Civil Rights Museum|Jackson
H|Medgar and Myrlie Evers Home|Jackson
H|Rowan Oak (William Faulkner's home)|Oxford
H|Beauvoir|Biloxi
H|Longwood|Natchez
H|Emmett Till Interpretive Center|Sumner
A|B.B. King Museum|Indianola
A|Delta Blues Museum|Clarksdale
A|The Crossroads|Clarksdale
A|Biloxi Lighthouse|Biloxi
A|INFINITY Science Center|~Pearlington
N|Natchez Trace Parkway|~Tupelo
N|Gulf Islands National Seashore|Ocean Springs
N|Tishomingo State Park|~Tishomingo`,
MO:`H|Gateway Arch|St. Louis
H|Old Courthouse|St. Louis
H|Harry S. Truman Library|Independence
H|Mark Twain Boyhood Home|Hannibal
H|National WWI Museum and Memorial|Kansas City
H|Pony Express Museum|St. Joseph
H|Laura Ingalls Wilder Home|Mansfield
H|George Washington Carver National Monument|~Diamond
A|Busch Stadium|St. Louis
A|City Museum|St. Louis
A|Forest Park and Saint Louis Zoo|St. Louis
A|Arrowhead Stadium|Kansas City
A|Country Club Plaza|Kansas City
A|Silver Dollar City|~Branson
A|Branson 76 Strip|Branson
N|Meramec Caverns|~Stanton
N|Lake of the Ozarks|~Osage Beach
N|Johnson's Shut-Ins State Park|~Middle Brook`,
MT:`N|Glacier National Park|~West Glacier
N|Flathead Lake|~Polson
N|Gates of the Mountains|~Helena
N|Makoshika State Park|Glendive
N|Lewis and Clark Caverns|~Whitehall
N|Beartooth Highway|~Red Lodge
N|Giant Springs|Great Falls
N|Yellowstone National Park (north and west entrances)|~Gardiner
H|Little Bighorn Battlefield National Monument|~Crow Agency
H|Pompeys Pillar National Monument|~Pompeys Pillar
H|Virginia City Historic District|Virginia City
H|Berkeley Pit|Butte
H|World Museum of Mining|Butte
H|Grant-Kohrs Ranch|Deer Lodge
A|Museum of the Rockies|Bozeman
A|C. M. Russell Museum|Great Falls
A|Big Sky Resort|Big Sky`,
NE:`N|Chimney Rock National Historic Site|~Bayard
N|Scotts Bluff National Monument|~Gering
N|Toadstool Geologic Park|~Crawford
N|Sandhills|~Valentine
N|Niobrara National Scenic River|~Valentine
H|Homestead National Historical Park|~Beatrice
H|Buffalo Bill Ranch|North Platte
H|Golden Spike Tower|North Platte
H|Fort Robinson|~Crawford
H|Ashfall Fossil Beds|~Royal
H|Nebraska State Capitol|Lincoln
A|Carhenge|~Alliance
A|Henry Doorly Zoo|Omaha
A|Memorial Stadium|Lincoln
A|The Archway|Kearney
A|Boys Town|Boys Town
A|Bob Kerrey Pedestrian Bridge|Omaha`,
NV:`A|Las Vegas Strip|~Paradise
A|Welcome to Fabulous Las Vegas Sign|~Paradise
A|Bellagio Fountains|~Paradise
A|Sphere|~Paradise
A|Fremont Street Experience|Las Vegas
A|The Mob Museum|Las Vegas
A|Neon Museum|Las Vegas
A|Reno Arch|Reno
A|Black Rock Desert (Burning Man)|~Gerlach
H|Hoover Dam|~Boulder City
H|Virginia City Historic District|Virginia City
H|Nevada State Railroad Museum|Carson City
N|Great Basin National Park|~Baker
N|Red Rock Canyon|~Las Vegas
N|Valley of Fire State Park|~Overton
N|Lake Mead|~Boulder City
N|Lake Tahoe|~Incline Village`,
NH:`N|Mount Washington and Cog Railway|~Bretton Woods
N|Franconia Notch and Flume Gorge|~Lincoln
N|Old Man of the Mountain Profile Plaza|~Franconia
N|Lake Winnipesaukee|Laconia
N|Kancamagus Highway|~Lincoln
N|Mount Monadnock|~Jaffrey
H|Strawbery Banke Museum|Portsmouth
H|USS Albacore Museum|Portsmouth
H|Canterbury Shaker Village|Canterbury
H|Saint-Gaudens National Historical Park|Cornish
H|Franklin Pierce Homestead|Hillsborough
H|Robert Frost Farm|Derry
A|Mount Washington Hotel|~Bretton Woods
A|Hampton Beach|~Hampton
A|McAuliffe-Shepard Discovery Center|Concord
A|New Hampshire Motor Speedway|Loudon
A|Castle in the Clouds|Moultonborough`,
NJ:`A|Atlantic City Boardwalk|Atlantic City
A|Steel Pier|Atlantic City
A|Lucy the Elephant|Margate City
A|MetLife Stadium|East Rutherford
A|American Dream Mall|East Rutherford
A|Six Flags Great Adventure|Jackson Township
A|Liberty Science Center|Jersey City
A|Princeton University Nassau Hall|Princeton
H|Thomas Edison National Historical Park|West Orange
H|Washington Crossing State Park|~Titusville
H|Morristown National Historical Park|Morristown
H|Battleship New Jersey|Camden
H|Cape May Historic District|Cape May
H|Grover Cleveland Birthplace|Caldwell
N|Delaware Water Gap|~Columbia
N|Paterson Great Falls|Paterson
N|Sandy Hook|~Highlands
N|High Point State Park|~Sussex`,
NM:`N|Carlsbad Caverns National Park|~Carlsbad
N|White Sands National Park|~Alamogordo
N|Shiprock|~Shiprock
N|Bisti Badlands|~Farmington
N|Tent Rocks National Monument|~Cochiti Pueblo
H|Taos Pueblo|~Taos
H|Palace of the Governors|Santa Fe
H|Loretto Chapel|Santa Fe
H|Chaco Culture National Historical Park|~Nageezi
H|Bandelier National Monument|~Los Alamos
H|Gila Cliff Dwellings|~Silver City
H|Billy the Kid's Grave|Fort Sumner
A|Meow Wolf|Santa Fe
A|International UFO Museum|Roswell
A|Very Large Array|~Magdalena
A|Sandia Peak Tramway|Albuquerque
A|Albuquerque Balloon Fiesta Park|Albuquerque
A|Spaceport America|~Truth or Consequences`,
NY:`H|Statue of Liberty|New York City
H|Ellis Island|New York City
H|9/11 Memorial and One World Trade Center|New York City
H|Brooklyn Bridge|New York City
H|Grant's Tomb|New York City
H|Stonewall National Monument|New York City
A|Empire State Building|New York City
A|Times Square|New York City
A|Broadway Theater District|New York City
A|Rockefeller Center|New York City
A|Radio City Music Hall|New York City
A|Central Park|New York City
A|Chrysler Building|New York City
A|Grand Central Terminal|New York City
A|Flatiron Building|New York City
A|Wall Street and Charging Bull|New York City
A|Metropolitan Museum of Art|New York City
A|American Museum of Natural History|New York City
A|Guggenheim Museum|New York City
A|Yankee Stadium|New York City
A|Coney Island|New York City
A|High Line|New York City
A|St. Patrick's Cathedral|New York City
A|National Baseball Hall of Fame|Cooperstown
A|Corning Museum of Glass|Corning
H|U.S. Military Academy|West Point
H|Franklin D. Roosevelt Home|Hyde Park
H|New York State Capitol|Albany
N|Niagara Falls|Niagara Falls
N|Watkins Glen State Park|Watkins Glen
N|Letchworth State Park|~Castile
N|Lake Placid Olympic Sites|Lake Placid`,
NC:`N|Great Smoky Mountains National Park|~Cherokee
N|Blue Ridge Parkway|~Asheville
N|Grandfather Mountain|~Linville
N|Chimney Rock State Park|Chimney Rock
N|Cape Hatteras Lighthouse|~Buxton
H|Wright Brothers National Memorial|Kill Devil Hills
H|Fort Raleigh National Historic Site|Manteo
H|International Civil Rights Center & Museum|Greensboro
H|Old Salem|Winston-Salem
H|Tryon Palace|New Bern
A|Biltmore Estate|Asheville
A|USS North Carolina Battleship Memorial|Wilmington
A|NASCAR Hall of Fame|Charlotte
A|Charlotte Motor Speedway|Concord
A|Pinehurst Resort|Pinehurst
A|Duke Chapel|Durham
A|Andy Griffith Museum|Mount Airy`,
ND:`N|Theodore Roosevelt National Park|Medora
N|Lake Sakakawea|~Garrison
N|Pembina Gorge|~Walhalla
H|Fort Union Trading Post|~Williston
H|Knife River Indian Villages|~Stanton
H|Fort Abraham Lincoln State Park|~Mandan
H|North Dakota Heritage Center|Bismarck
H|Ronald Reagan Minuteman Missile Site|~Cooperstown
A|Enchanted Highway|Regent
A|World's Largest Buffalo|Jamestown
A|World's Largest Holstein Cow|New Salem
A|International Peace Garden|~Dunseith
A|Fargo Woodchipper|Fargo
A|Scandinavian Heritage Park|Minot
A|Chateau de Morès|Medora
A|Geographical Center of North America Monument|Rugby`,
OH:`N|Cuyahoga Valley National Park|~Peninsula
N|Hocking Hills State Park|~Logan
N|Marblehead Lighthouse|Marblehead
H|National Museum of the U.S. Air Force|~Dayton
H|Dayton Aviation Heritage National Historical Park|Dayton
H|Serpent Mound|~Peebles
H|National Underground Railroad Freedom Center|Cincinnati
H|James A. Garfield National Historic Site|Mentor
H|William McKinley Memorial|Canton
H|Perry's Victory and International Peace Memorial|Put-in-Bay
A|Rock & Roll Hall of Fame|Cleveland
A|A Christmas Story House|Cleveland
A|Pro Football Hall of Fame|Canton
A|Cedar Point|Sandusky
A|Kings Island|Mason
A|Ohio Stadium|Columbus
A|John A. Roebling Suspension Bridge|Cincinnati`,
OK:`H|Oklahoma City National Memorial|Oklahoma City
H|National Cowboy & Western Heritage Museum|Oklahoma City
H|Greenwood Rising (Black Wall Street)|Tulsa
H|Will Rogers Memorial Museum|Claremore
H|Cherokee National History Museum|Tahlequah
H|Fort Sill|~Lawton
A|Golden Driller|Tulsa
A|Center of the Universe|Tulsa
A|Woody Guthrie Center|Tulsa
A|Blue Whale of Catoosa|Catoosa
A|Pops 66 Soda Ranch|Arcadia
A|Round Barn|Arcadia
A|Route 66 Museum|Clinton
N|Wichita Mountains Wildlife Refuge|~Lawton
N|Chickasaw National Recreation Area|Sulphur
N|Turner Falls|~Davis
N|Great Salt Plains|~Jet`,
OR:`N|Crater Lake National Park|~Crater Lake
N|Multnomah Falls|~Bridal Veil
N|Columbia River Gorge|~Cascade Locks
N|Mount Hood and Timberline Lodge|~Government Camp
N|Haystack Rock|Cannon Beach
N|Thor's Well|~Yachats
N|Smith Rock State Park|~Terrebonne
N|Painted Hills|~Mitchell
N|Silver Falls State Park|~Silverton
N|Oregon Caves National Monument|~Cave Junction
H|Astoria Column|Astoria
H|Fort Clatsop (Lewis and Clark)|~Astoria
H|Vista House|~Corbett
A|Powell's City of Books|Portland
A|International Rose Test Garden|Portland
A|Oregon Shakespeare Festival|Ashland
A|Sea Lion Caves|~Florence`,
PA:`H|Liberty Bell|Philadelphia
H|Independence Hall|Philadelphia
H|Betsy Ross House|Philadelphia
H|Eastern State Penitentiary|Philadelphia
H|Gettysburg National Military Park|Gettysburg
H|Valley Forge National Historical Park|~King of Prussia
H|Flight 93 National Memorial|~Stoystown
A|Rocky Steps, Philadelphia Museum of Art|Philadelphia
A|Reading Terminal Market|Philadelphia
A|Hersheypark|~Hershey
A|Fallingwater|~Mill Run
A|Duquesne Incline|Pittsburgh
A|Point State Park Fountain|Pittsburgh
A|Andy Warhol Museum|Pittsburgh
A|Gobbler's Knob (Punxsutawney Phil)|Punxsutawney
A|Crayola Experience|Easton
A|Pennsylvania Dutch Country|~Intercourse
N|Ricketts Glen State Park|~Benton
N|Pine Creek Gorge|~Wellsboro`,
RI:`H|The Breakers|Newport
H|Marble House|Newport
H|Touro Synagogue|Newport
H|Fort Adams|Newport
H|Slater Mill|Pawtucket
H|Roger Williams National Memorial|Providence
H|First Baptist Church in America|Providence
H|Rhode Island State House|Providence
A|Cliff Walk|Newport
A|International Tennis Hall of Fame|Newport
A|WaterFire|Providence
A|Big Blue Bug|Providence
A|Flying Horse Carousel|Westerly
A|Green Animals Topiary Garden|Portsmouth
N|Mohegan Bluffs and Southeast Lighthouse|New Shoreham
N|Beavertail Lighthouse|Jamestown
N|Roger Williams Park Zoo|Providence`,
SC:`H|Fort Sumter|~Charleston
H|Rainbow Row|Charleston
H|Boone Hall Plantation|Mount Pleasant
H|Middleton Place|~Charleston
H|Magnolia Plantation and Gardens|~Charleston
H|South Carolina State House|Columbia
H|Cowpens National Battlefield|~Gaffney
A|Arthur Ravenel Jr. Bridge|Charleston
A|USS Yorktown (Patriots Point)|Mount Pleasant
A|Myrtle Beach Boardwalk and SkyWheel|Myrtle Beach
A|Brookgreen Gardens|Murrells Inlet
A|Harbour Town Lighthouse|Hilton Head Island
A|Peachoid|Gaffney
A|Darlington Raceway|~Darlington
A|Falls Park on the Reedy|Greenville
N|Congaree National Park|~Hopkins
N|Table Rock State Park|~Pickens`,
SD:`H|Mount Rushmore National Memorial|~Keystone
H|Crazy Horse Memorial|~Crazy Horse
H|Deadwood Historic District|Deadwood
H|Minuteman Missile National Historic Site|~Wall
H|Wounded Knee Memorial|~Wounded Knee
H|Ingalls Homestead|De Smet
A|Corn Palace|Mitchell
A|Wall Drug|Wall
A|Sturgis Motorcycle Rally|Sturgis
A|Dinosaur Park|Rapid City
A|Mammoth Site|Hot Springs
N|Badlands National Park|~Interior
N|Wind Cave National Park|~Hot Springs
N|Jewel Cave National Monument|~Custer
N|Custer State Park|~Custer
N|Needles Highway|~Custer
N|Falls Park|Sioux Falls`,
TN:`A|Graceland|Memphis
A|Beale Street|Memphis
A|Sun Studio|Memphis
A|Grand Ole Opry|Nashville
A|Ryman Auditorium|Nashville
A|Country Music Hall of Fame|Nashville
A|The Parthenon|Nashville
A|Dollywood|Pigeon Forge
A|Tennessee Aquarium|Chattanooga
A|Ruby Falls|~Chattanooga
A|Jack Daniel's Distillery|Lynchburg
A|Bristol Motor Speedway|Bristol
H|National Civil Rights Museum (Lorraine Motel)|Memphis
H|The Hermitage|~Nashville
H|American Museum of Science and Energy|Oak Ridge
H|Shiloh National Military Park|~Shiloh
N|Great Smoky Mountains National Park|Gatlinburg
N|Lookout Mountain|~Lookout Mountain
N|Fall Creek Falls|~Spencer`,
TX:`H|The Alamo|San Antonio
H|San Antonio Missions|San Antonio
H|Sixth Floor Museum, Dealey Plaza|Dallas
H|San Jacinto Monument|La Porte
H|Texas State Capitol|Austin
H|LBJ Ranch|~Stonewall
A|River Walk|San Antonio
A|Space Center Houston|Houston
A|Reunion Tower|Dallas
A|AT&T Stadium|Arlington
A|Six Flags Over Texas|Arlington
A|Fort Worth Stockyards|Fort Worth
A|Cadillac Ranch|~Amarillo
A|South Congress Avenue|Austin
A|Galveston Pleasure Pier|Galveston
A|Prada Marfa|~Valentine
N|Big Bend National Park|~Terlingua
N|Guadalupe Mountains National Park|~Salt Flat
N|Palo Duro Canyon|~Canyon
N|Enchanted Rock|~Fredericksburg
N|Padre Island National Seashore|~Corpus Christi
N|Natural Bridge Caverns|~San Antonio`,
UT:`N|Zion National Park|~Springdale
N|Bryce Canyon National Park|~Bryce
N|Arches National Park (Delicate Arch)|~Moab
N|Canyonlands National Park|~Moab
N|Capitol Reef National Park|~Torrey
N|Monument Valley|~Oljato-Monument Valley
N|Bonneville Salt Flats|~Wendover
N|Great Salt Lake and Antelope Island|~Syracuse
N|Natural Bridges National Monument|~Blanding
N|Rainbow Bridge National Monument|~Page, Arizona
H|Temple Square|Salt Lake City
H|Golden Spike National Historical Park|~Promontory
H|This Is the Place Monument|Salt Lake City
H|Utah State Capitol|Salt Lake City
A|Utah Olympic Park|~Park City
A|Sundance Resort|~Sundance
A|Spiral Jetty|~Corinne`,
VT:`N|Green Mountains and the Long Trail|~Stowe
N|Mount Mansfield|~Stowe
N|Quechee Gorge|~Quechee
N|Lake Champlain Waterfront|Burlington
N|Smugglers' Notch|~Jeffersonville
H|Bennington Battle Monument|Bennington
H|Robert Frost's Grave|Bennington
H|Calvin Coolidge Homestead|~Plymouth Notch
H|Vermont State House|Montpelier
H|Hildene (Lincoln family home)|Manchester
A|Ben & Jerry's Factory|~Waterbury
A|Shelburne Museum|Shelburne
A|Church Street Marketplace|Burlington
A|Trapp Family Lodge|Stowe
A|Vermont Teddy Bear Factory|Shelburne
A|Simon Pearce Mill|~Quechee`,
VA:`H|Arlington National Cemetery|~Arlington
H|The Pentagon|~Arlington
H|Marine Corps War Memorial (Iwo Jima)|~Arlington
H|Mount Vernon|~Mount Vernon
H|Monticello|~Charlottesville
H|Colonial Williamsburg|Williamsburg
H|Historic Jamestowne|~Jamestown
H|Yorktown Battlefield|~Yorktown
H|Appomattox Court House|~Appomattox
H|Manassas National Battlefield Park|~Manassas
H|Virginia State Capitol|Richmond
A|Busch Gardens Williamsburg|~Williamsburg
A|Virginia Beach Boardwalk|Virginia Beach
A|Chesapeake Bay Bridge-Tunnel|Virginia Beach
A|Udvar-Hazy Center|~Chantilly
A|Natural Bridge State Park|~Natural Bridge
N|Shenandoah National Park|~Luray
N|Luray Caverns|Luray`,
WA:`A|Space Needle|Seattle
A|Pike Place Market|Seattle
A|Museum of Pop Culture|Seattle
A|Chihuly Garden and Glass|Seattle
A|Fremont Troll|Seattle
A|Museum of Flight|Tukwila
A|Boeing Everett Factory Tour|Everett
A|Leavenworth Bavarian Village|Leavenworth
A|Museum of Glass|Tacoma
H|Fort Vancouver National Historic Site|Vancouver
H|Whitman Mission National Historic Site|~Walla Walla
H|Grand Coulee Dam|Coulee Dam
H|Maryhill Stonehenge|~Maryhill
N|Mount Rainier National Park|~Ashford
N|Olympic National Park|~Port Angeles
N|North Cascades National Park|~Newhalem
N|Mount St. Helens|~Toutle
N|Snoqualmie Falls|Snoqualmie
N|San Juan Islands|Friday Harbor`,
WV:`N|New River Gorge National Park|~Fayetteville
N|Blackwater Falls|~Davis
N|Seneca Rocks|~Seneca Rocks
N|Spruce Knob|~Riverton
N|Dolly Sods Wilderness|~Davis
H|Harpers Ferry National Historical Park|Harpers Ferry
H|Trans-Allegheny Lunatic Asylum|Weston
H|Grave Creek Mound|Moundsville
H|West Virginia Penitentiary|Moundsville
H|West Virginia State Capitol|Charleston
H|Beckley Exhibition Coal Mine|Beckley
A|New River Gorge Bridge|~Fayetteville
A|The Greenbrier|White Sulphur Springs
A|Green Bank Observatory|~Green Bank
A|Mothman Statue|Point Pleasant
A|Cass Scenic Railroad|~Cass`,
WI:`N|Apostle Islands National Lakeshore|~Bayfield
N|Wisconsin Dells|Wisconsin Dells
N|Devil's Lake State Park|~Baraboo
N|Cave Point County Park|~Sturgeon Bay
H|Taliesin|~Spring Green
H|Wisconsin State Capitol|Madison
H|Circus World Museum|Baraboo
H|Little White Schoolhouse|Ripon
A|Lambeau Field|Green Bay
A|Harley-Davidson Museum|Milwaukee
A|Milwaukee Art Museum|Milwaukee
A|Bronze Fonz|Milwaukee
A|House on the Rock|~Spring Green
A|National Mustard Museum|Middleton
A|EAA Aviation Museum|Oshkosh
A|National Freshwater Fishing Hall of Fame (giant muskie)|Hayward`,
WY:`N|Yellowstone National Park (Old Faithful)|~Old Faithful Village
N|Grand Teton National Park|~Moose
N|Devils Tower National Monument|~Hulett
N|Jackson Hole|Jackson
N|Fossil Butte National Monument|~Kemmerer
N|Flaming Gorge|~Green River
N|Hot Springs State Park|Thermopolis
H|Fort Laramie National Historic Site|~Fort Laramie
H|Independence Rock|~Alcova
H|Wyoming Territorial Prison|Laramie
H|Heart Mountain Interpretive Center|~Powell
H|Wyoming State Capitol|Cheyenne
A|Buffalo Bill Center of the West|Cody
A|Antler Arches, Town Square|Jackson
A|Cheyenne Frontier Days|Cheyenne
A|National Museum of Wildlife Art|~Jackson`
};
const LANDMARKS=Object.fromEntries(Object.entries(LANDMARK_DATA).map(([a,t])=>[a,t.split('\n').map(l=>{
  const [kind,name,c]=l.split('|'),near=c[0]==='~';
  return {kind,name,city:near?c.slice(1):c,near};
})]));
