/* Local file-based SFX manager. Playback begins only after user interaction. */
(function(w){
 var files={tap:'goldcoin/assets/audio/sfx/tap.wav',button:'goldcoin/assets/audio/sfx/button.wav',buy:'goldcoin/assets/audio/sfx/buy.wav',reward:'goldcoin/assets/audio/sfx/reward.wav',boost:'goldcoin/assets/audio/sfx/boost.wav'};
 var pool={};
 function play(name){try{var src=files[name]||files.button;var a=pool[name];if(!a){a=new Audio(src);a.preload='auto';pool[name]=a;}else{a.pause();a.currentTime=0;}var p=a.play();if(p&&p.catch)p.catch(function(){});return true;}catch(e){return false;}}
 w.GoldCoinAudio={play:play,setEnabled:function(v){w.GoldCoinAudio.enabled=!!v;},enabled:true};
})(window);
