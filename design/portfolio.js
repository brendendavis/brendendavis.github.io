const filters = document.querySelector('.project-filters');
if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-project-filter]');
    if (!button) return;
    let visible = 0;
    document.querySelectorAll('[data-project-category]').forEach(card => {
      card.hidden = button.dataset.projectFilter !== 'all' && !card.dataset.projectCategory.split(' ').includes(button.dataset.projectFilter);
      if (!card.hidden) visible++;
    });
    filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.getElementById('filter-status').textContent = `${visible} featured projects shown`;
  });
}
const modal = document.getElementById('lightbox-modal');
if (modal) {
  const image = modal.querySelector('.lightbox-content');
  const video = modal.querySelector('.lightbox-video');
  const iframe = modal.querySelector('iframe');
  const frame = modal.querySelector('.lightbox-video__frame');
  const sourceLink = document.createElement('a');
  sourceLink.className = 'text-link';
  sourceLink.target = '_blank';
  sourceLink.rel = 'noopener noreferrer';
  modal.querySelector('.lightbox-caption').append(sourceLink);
  const previous = modal.querySelector('.lightbox-prev');
  const next = modal.querySelector('.lightbox-next');
  const counter = modal.querySelector('.lightbox-counter');
  let slides = [], index = 0, currentAlt = '';
  const showSlide = offset => {
    index = (offset + slides.length) % slides.length;
    image.src = slides[index];
    image.alt = `${currentAlt}${slides.length > 1 ? ` — slide ${index + 1}` : ''}`;
    counter.textContent = `${index + 1} / ${slides.length}`;
  };
  document.querySelectorAll('.gallery--works .work-item').forEach(item => {
    if (item.dataset.external) return;
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.setAttribute('aria-label', `View ${item.dataset.title || item.querySelector('img')?.alt || 'design work'}`);
    const open = () => {
      const title = item.dataset.title || item.querySelector('.work-subtitle')?.textContent.trim() || 'Selected work';
      modal.querySelector('.lightbox-title').textContent = title;
      modal.querySelector('.lightbox-desc').textContent = item.dataset.desc || '';
      modal.querySelector('.lightbox-caption').style.display = 'block';
      const isVideo = !!item.dataset.video;
      sourceLink.hidden = !isVideo;
      image.style.display = isVideo ? 'none' : 'block';
      video.style.display = isVideo ? 'block' : 'none';
      video.setAttribute('aria-hidden', String(!isVideo));
      slides = isVideo ? [] : (item.dataset.carousel?.split(',') || [item.querySelector('img').src]);
      currentAlt = item.querySelector('img')?.alt || title;
      previous.style.display = next.style.display = counter.style.display = slides.length > 1 ? 'block' : 'none';
      if (isVideo) {
        const url = new URL(item.dataset.video);
        if (url.hostname.includes('youtube.com')) { url.searchParams.set('autoplay','1'); url.searchParams.set('rel','0'); }
        iframe.src = url.href;
        sourceLink.href = url.hostname.includes('youtube.com') ? `https://www.youtube.com/watch?v=${url.pathname.split('/').pop()}` : url.href.replace('/preview', '/view');
        sourceLink.textContent = url.hostname.includes('youtube.com') ? 'Watch on YouTube ↗' : 'Open original ↗';
        iframe.title = title;
        frame.classList.toggle('lightbox-video--portrait', item.dataset.aspect === 'portrait');
      } else { showSlide(0); }
      modal.showModal();
      document.body.style.overflow = 'hidden';
    };
    item.addEventListener('click',open);
    item.addEventListener('keydown',event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  });
  previous.addEventListener('click',() => showSlide(index-1));
  next.addEventListener('click',() => showSlide(index+1));
  modal.querySelector('.close').addEventListener('click',() => modal.close());
  modal.addEventListener('click',event => { if (event.target === modal) modal.close(); });
  modal.addEventListener('keydown',event => {
    if (!slides.length) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(index-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(index+1); }
  });
  modal.addEventListener('close',() => { iframe.src = ''; image.removeAttribute('src'); document.body.style.overflow = ''; });
}
