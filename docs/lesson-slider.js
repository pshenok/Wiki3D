// Native range controls emit no input event at an unchanged endpoint.
// A lesson can still be running while it holds that pose for reading.
export function onSeekLimit(slider,pause){
  slider.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const value=slider.valueAsNumber
    if(value===0&&['Home','ArrowLeft','ArrowDown','PageDown'].includes(e.key)||
       value===100&&['End','ArrowRight','ArrowUp','PageUp'].includes(e.key))pause(value)
  }
}
