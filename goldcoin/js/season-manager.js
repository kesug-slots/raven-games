/* GoldCoin seasonal theme manager — no network, no dependencies. */
(function(){
  var names=['winter','spring','summer','autumn'];
  var month=(new Date()).getMonth();
  var season= month===11||month<=1?'winter':month>=2&&month<=4?'spring':month>=5&&month<=7?'summer':'autumn';
  var key='goldcoin-season-override-v1';
  try { var saved=localStorage.getItem(key); if(saved==='auto'){} else if(names.indexOf(saved)>=0) season=saved; } catch(e){}
  document.documentElement.setAttribute('data-season',season);
  document.documentElement.setAttribute('data-season-mode','auto');
  window.GoldCoinSeason={current:function(){return season;},set:function(next){if(names.indexOf(next)<0)return false;season=next;document.documentElement.setAttribute('data-season',season);document.documentElement.setAttribute('data-season-mode','manual');try{localStorage.setItem(key,next)}catch(e){}return true;},automatic:function(){try{localStorage.setItem(key,'auto')}catch(e){};season=month===11||month<=1?'winter':month<=4?'spring':month<=7?'summer':'autumn';document.documentElement.setAttribute('data-season',season);document.documentElement.setAttribute('data-season-mode','auto');}};
})();
