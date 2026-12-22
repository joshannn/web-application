const loginButton = document.getElementById('loginButton');
const overlay = document.getElementById('overlay');
const closeButton = document.getElementById('closeButton');
const boxes = document.querySelectorAll('.box');

function closeLogin() {
  overlay.hidden = true;
  loginButton.setAttribute('aria-expanded', 'false');
  loginButton.focus();
}

loginButton.addEventListener('click', () => {
  if (!overlay.hidden) {
    closeLogin();
    return;
  }
  overlay.hidden = false;
  loginButton.setAttribute('aria-expanded', 'true');
  document.getElementById('email').focus();
});

closeButton.addEventListener('click', closeLogin);
overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeLogin();
});

boxes.forEach((box) => {
  box.addEventListener('mouseenter', () => {
    box.style.backgroundColor = box.dataset.color;
    box.style.color = ['red', 'green', 'blue'].includes(box.dataset.color) ? 'white' : '#111';
  });
  box.addEventListener('mouseleave', () => {
    box.style.backgroundColor = 'white';
    box.style.color = '#111';
  });
});
