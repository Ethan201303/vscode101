const form = document.getElementById('recipe-form');
const listEl = document.getElementById('recipe-list');

const SAMPLE_RECIPES = [
  { id: genId(), name: '番茄意面', description: '番茄、意面、蒜、橄榄油，简单快手。', favorite: true},
  { id: genId(), name: '炒饭', description: '剩饭、鸡蛋、青葱、蔬菜，快速翻炒。', favorite: false},
  { id: genId(), name: '奶油蘑菇汤', description: '蘑菇、奶油、洋葱，温暖舒服。', favorite: false}
];

function genId(){
  return Math.random().toString(36).slice(2,9);
}

function loadRecipes(){
  const raw = localStorage.getItem('recipes');
  if(!raw){
    localStorage.setItem('recipes', JSON.stringify(SAMPLE_RECIPES));
    return SAMPLE_RECIPES.slice();
  }
  try{
    // ensure older entries get a default favorite flag
    const parsed = JSON.parse(raw);
    return parsed.map(r => ({ favorite: false, ...r }));
  }catch(e){
    return SAMPLE_RECIPES.slice();
  }
}

let recipes = loadRecipes();

function save(){
  localStorage.setItem('recipes', JSON.stringify(recipes));
}

function render(){
  listEl.innerHTML = '';
  if(recipes.length === 0){
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = '还没有食谱，试着添加一个吧！';
    listEl.appendChild(empty);
    return;
  }

  // show favorites first
  const sorted = [...recipes].sort((a,b)=> (b.favorite?1:0) - (a.favorite?1:0));

  sorted.forEach(r =>{
    const li = document.createElement('li');
    li.className = 'recipe-card';

    const left = document.createElement('div');
    left.className = 'card-left';
    const h3 = document.createElement('h3');
    h3.textContent = r.name;
    const p = document.createElement('p');
    p.textContent = r.description || '';
    left.appendChild(h3);
    left.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    // favorite (star) button
    const fav = document.createElement('button');
    fav.className = 'btn-fav';
    fav.setAttribute('aria-pressed', r.favorite ? 'true' : 'false');
    fav.title = r.favorite ? '取消收藏' : '设为收藏';
    fav.textContent = r.favorite ? '★' : '☆';
    fav.addEventListener('click', ()=>{
      toggleFavorite(r.id);
    });

    const del = document.createElement('button');
    del.className = 'btn-delete';
    del.textContent = '删除';
    del.addEventListener('click', ()=>{
      deleteRecipe(r.id);
    });

    actions.appendChild(fav);
    actions.appendChild(del);

    li.appendChild(left);
    li.appendChild(actions);
    listEl.appendChild(li);
  })
}

function addRecipe(name, desc){
  const item = { id: genId(), name: name.trim(), description: desc.trim(), favorite: false };
  recipes.unshift(item);
  save();
  render();
}

function toggleFavorite(id){
  recipes = recipes.map(r => r.id === id ? { ...r, favorite: !r.favorite } : r);
  save();
  render();
}

function deleteRecipe(id){
  recipes = recipes.filter(r=>r.id !== id);
  save();
  render();
}

form.addEventListener('submit', e=>{
  e.preventDefault();
  const name = form.elements['name'].value;
  const description = form.elements['description'].value;
  if(!name || name.trim() === ''){
    return;
  }
  addRecipe(name, description);
  form.reset();
  form.elements['name'].focus();
});

// initial render
render();
