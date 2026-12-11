/*! Tools Maya — All Tools page search (client-side, no external deps) */
(function(){
  var inp = document.getElementById("all-tools-search");
  if (!inp) return;
  inp.addEventListener("input", function(){
    var q = inp.value.trim().toLowerCase();
    document.querySelectorAll("main section").forEach(function(sec){
      var shown = 0;
      sec.querySelectorAll("li").forEach(function(li){
        var match = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        li.style.display = match ? "" : "none";
        if (match) shown++;
      });
      sec.style.display = shown ? "" : "none";
    });
  });
})();
