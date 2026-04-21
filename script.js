// 蓋の回転を制御するシンプルな例
const lid = document.querySelector('.lid-component');
const angleSlider = document.querySelector('#angle-slider');

angleSlider.addEventListener('input', (e) => {
  const angle = e.target.value;
  // 背面のヒンジ位置を軸に回転させる
  lid.style.transform = `rotateX(${angle}deg)`;
});