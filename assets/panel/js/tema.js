/* Solo modo claro (4 dic · parte 15): se fija antes de pintar la página y se guarda «light» por si quedaba «dark» de antes. */
try{document.documentElement.setAttribute("data-theme","light");localStorage.setItem("thevalue_theme","light");}catch(e){}
