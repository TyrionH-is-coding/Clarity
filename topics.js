// 教材章节与补充资料链接见“教材与标注说明”。
(() => {
  const compare=(label,choices)=>`
    <div class="comparison">
      <div class="examples" role="group" aria-label="${label}">
        ${Object.entries(choices).map(([key,name])=>`<button data-example="${key}" aria-controls="example-result">${name}</button>`).join('')}
      </div>
      <div id="example-result" aria-live="polite"></div>
    </div>`;

  function configuration(symbol,d,s,explanation){
    // 等能轨道先单占，再配对。只画 [Ar] 之外的两个能级。
    function level(name,count,boxes){
      const arrows=Array.from({length:boxes},(_,i)=>i<count-boxes?'↑↓':i<count?'↑':'');
      return `<div class="level" role="img" aria-label="${name} 能级，${count} 个电子，${arrows.filter(x=>x==='↑').length} 个未成对电子">
        <div>${arrows.map(pair=>`<span>${pair}</span>`).join('')}</div>${name}</div>`;
    }
    return `<div class="formula">${symbol}　[Ar] 3d<sup>${d}</sup> 4s<sup>${s}</sup></div>
      <div class="orbitals">${level('3d',d,5)}${level('4s',s,1)}</div>
      <p>${explanation}</p>`;
  }

  window.TOPICS={
    alkali:{
      label:'共同性质',source:'必修一 §4.1、§4.3 · 必修二 §5.1',
      content:`<h3>锂、钠、钾为什么性质相似？</h3>
        <p>第 1 族中除氢以外的元素是碱金属。它们的原子最外层都只有 <strong>1 个电子</strong>，在反应中容易失去这个电子，形成带一个单位正电荷的阳离子。</p>
        <div class="comparison">
          <table><thead><tr><th>原子</th><th>各层电子数</th><th>失去 1 个电子后</th></tr></thead>
          <tbody><tr><td>Li</td><td>2、<strong>1</strong></td><td>Li⁺</td></tr>
          <tr><td>Na</td><td>2、8、<strong>1</strong></td><td>Na⁺</td></tr>
          <tr><td>K</td><td>2、8、8、<strong>1</strong></td><td>K⁺</td></tr></tbody></table>
        </div>
        <h4>单质有哪些共性？</h4>
        <p>锂、钠、钾都是质地较软、熔点较低的金属。它们都有较强的还原性，能与氧气反应，也能与水反应生成相应的氢氧化物和氢气。</p>
        <div class="formula">2Na + 2H₂O → 2NaOH + H₂↑</div>
        <p>“浮、熔、游、响、红”中的“红”来自酚酞。生成的氢氧化钠使溶液呈碱性，滴有酚酞的溶液就变红了。</p>
        <h4>同一族里，什么在变？</h4>
        <p>从锂到钠再到钾，电子层数增加，原子半径增大，最外层电子更容易失去。金属性逐渐增强，与水的反应也越来越剧烈。</p>`
    },
    halogen:{
      label:'氧化性与置换',source:'必修一 §2.1、§2.3、§4.1',
      content:`<h3>氯气为什么能从溴化物中置换出溴？</h3>
        <p>氟、氯、溴、碘都在第 17 族，原子最外层有 <strong>7 个电子</strong>。它们的单质具有氧化性，每个分子得到两个电子后形成两个卤素阴离子。</p>
        <h4>常温常压下的三种单质</h4>
        <div class="substances">
          <div><b>Cl₂</b>黄绿色气体</div><div><b>Br₂</b>深棕红色液体</div><div><b>I₂</b>紫黑色固体</div>
        </div>
        <p>单质的氧化性由强到弱为 <strong>F₂ ＞ Cl₂ ＞ Br₂ ＞ I₂</strong>。对应的离子中，I⁻ 比 Br⁻ 更容易失去电子，Br⁻ 又比 Cl⁻ 更容易失去电子。</p>
        <h4>比较水溶液中的置换反应</h4>
        ${compare('选择反应物',{chlorine:'Cl₂ 和 Br⁻',bromine:'Br₂ 和 I⁻',reverse:'I₂ 和 Br⁻'})}
        <h4>怎么确认碘的生成？</h4>
        <p>碘单质能使淀粉溶液变蓝，碘离子没有这个性质。氟气与水剧烈反应，不能用上面的水溶液反应直接比较。</p>`,
      initial:'chlorine',
      examples:{
        chlorine:'<div class="formula">Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂</div><p>Cl₂ 的氧化性强于 Br₂。Cl₂ 得到电子，被还原为 Cl⁻，Br⁻ 失去电子，被氧化为 Br₂。</p>',
        bromine:'<div class="formula">Br₂ + 2I⁻ → 2Br⁻ + I₂</div><p>Br₂ 的氧化性强于 I₂，能将 I⁻ 氧化成 I₂。氧化性更强的 Cl₂ 同样能置换出碘。</p>',
        reverse:'<div class="formula">不能置换出 Br₂</div><p>I₂ 的氧化性比 Br₂ 弱。在通常的水溶液条件下，I₂ 不能将 Br⁻ 氧化成 Br₂。</p>'
      }
    },
    transition:{
      label:'核外电子排布',source:'选必 2 §1.2 · 第 12～16 页',
      content:`<h3>3d 的第六个电子排在哪里？</h3>
        <p>比较第四周期的基态原子。用 <strong>[Ar]</strong> 代表与氩原子相同的 18 个内层电子，接着看 3d 和 4s 两个能级。</p>
        ${compare('选择基态原子',{Cr:'Cr 铬',Mn:'Mn 锰',Fe:'Fe 铁',Cu:'Cu 铜'})}
        <h4>怎样读轨道表示式？</h4>
        <p>每格代表一个轨道，每支箭头代表一个电子，箭头方向表示自旋状态。3d 有 5 个轨道，最多容纳 10 个电子。4s 只有 1 个轨道，最多容纳 2 个电子。</p>
        <h4>为什么先单占，再配对？</h4>
        <p>根据洪特规则，在能量相同的轨道中，电子优先以相同的自旋状态分别占据不同轨道。根据泡利不相容原理，同一轨道最多容纳两个电子，且自旋状态相反。</p>
        <p>对照铬和铜的基态排布，它们的 4s 都只有 1 个电子，3d 分别达到半满和全满。</p>`,
      initial:'Fe',
      examples:{
        Cr:configuration('Cr',5,1,'铬的 3d 半满，4s 有 1 个电子。两个能级合计有 6 个未成对电子。'),
        Mn:configuration('Mn',5,2,'锰的 5 个 3d 电子各占一个轨道，4s 的两个电子已经配对。'),
        Fe:configuration('Fe',6,2,'铁比锰多 1 个电子。第六个 3d 电子与先前的一个电子配对，留下 4 个未成对电子。'),
        Cu:configuration('Cu',10,1,'铜的 3d 全满，5 个轨道中的电子都已配对。唯一未成对的电子位于 4s 轨道。')
      }
    },
    metalloid:{
      label:'半导体性质',source:'选必 2 §1.3 · 材料应用拓展',
      content:`<h3>为什么芯片常用硅？</h3>
        <p>在金属与非金属的分界线附近，可以找到硅（Si）和锗（Ge）。晶体硅和晶体锗都是典型的<strong>半导体</strong>。</p>
        <div class="comparison">
          <div class="substances"><div>绝缘体<b>玻璃</b></div><div>半导体<b>硅、锗</b></div><div>导体<b>铜</b></div></div>
          <div class="conductivity">常温下，典型材料的导电能力由弱到强 →</div>
        </div>
        <h4>导电能力可以调节</h4>
        <p>在高纯度的硅中掺入微量的磷或硼，就能改变它的导电能力。这个过程叫作<strong>掺杂</strong>。</p>
        <p>利用这种可调性，可以在同一块硅片上制成许多晶体管。晶体管像微小的开关，能控制电流的通断。</p>
        <h4>回到元素周期表</h4>
        <p>在第 14 族找到硅，再向下一格就是锗。类金属是元素的分类，半导体描述材料的导电性质。判断具体材料时，还要看它的组成和结构。</p>`
    }
  };
})();
