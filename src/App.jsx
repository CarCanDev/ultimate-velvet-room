import { useState, useEffect } from 'react';

function App() {
  const [compendium, setCompendium] = useState([]);
  const [arcanaChart, setArcanaChart] = useState({});

  const [isDlcMode, setIsDlcMode] = useState(false);

  const [p1, setP1] = useState(null);
  const [p1Level, setP1Level] = useState('');

  const [p2, setP2] = useState(null);
  const [p2Level, setP2Level] = useState('');

  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [targetArcana, setTargetArcana] = useState('');
  const [foundCombinations, setFoundCombinations] = useState([]);

  useEffect(() => {

    const basePath = isDlcMode ? '/data/p3r/dlc' : '/data/p3r/base';

    Promise.all([
      fetch(`${basePath}/demon-data.json`).then(res => res.json()),
      fetch(`${basePath}/fusion-chart.json`).then(res => res.json()),
      fetch(`${basePath}/special-recipes.json`).then(res => res.json()).catch(() => ({}))
    ])
      .then(([demonsRaw, chartRaw, specialRecipesRaw]) => {

        // Transformando el demon-data al formato requerido con respaldos de seguridad
        const demonsArray = Object.keys(demonsRaw).map(name => {
          return {
            name: name,
            arcana: demonsRaw[name].arcana || demonsRaw[name].race,
            level: parseInt(demonsRaw[name].lvl || demonsRaw[name].level, 10),
            special: specialRecipesRaw ? specialRecipesRaw.hasOwnProperty(name) : false,
            item: demonsRaw[name].item || (demonsRaw[name].max ? "Objeto Especial / Tope de Arcano" : null)
          };
        });

        // Transformando la Matriz de Fusion Chart
        const chartDictionary = {};
        const races = chartRaw.races;
        const table = chartRaw.table;

        if (races && table) {
          races.forEach(arcana => {
            chartDictionary[arcana] = {};
          });

          for (let i = 0; i < table.length; i++) {
            // CORRECCIÓN: Agregado el .length al table[i]
            for (let j = 0; j < table[i].length; j++) {
              const resultChart = table[i][j];

              if (resultChart !== "-") {
                const arcana1 = races[i];
                const arcana2 = races[j];
                chartDictionary[arcana1][arcana2] = resultChart;
                chartDictionary[arcana2][arcana1] = resultChart;
              }
            }
          }
        }

        setCompendium(demonsArray);
        setArcanaChart(chartDictionary);
      });
  }, [isDlcMode]);

  const handleModeSwitch = (e) => {
    setIsDlcMode(e.target.checked);
    setP1(null); setP1Level('');
    setP2(null); setP2Level('');
    setResult(null); setError('');
    setTargetArcana(''); setFoundCombinations([]);
  }

  const handleSelect = (name, setPersona, setLevel) => {
    const personaFinded = compendium.find(p => p.name === name);
    if (personaFinded) {
      setPersona(personaFinded);
      setLevel(personaFinded.level);
    } else {
      setPersona(null);
      setLevel('');
    }
  };

  const calculateFusion = () => {
    if (!p1 || !p2) return setError('Por favor, selecciona Personas válidos de la lista.');
    if (p1.name === p2.name) return setError('No puedes fusionar el mismo Persona consigo mismo.');

    setError('');

    // Si el usuario borró el nivel, usa el base del json
    const actualLevel1 = parseInt(p1Level || p1.level);
    const actualLevel2 = parseInt(p2Level || p2.level);

    // Limpiamos espacios en blanco accidentales que puedan venir del JSON
    const arcana1 = p1.arcana.trim();
    const arcana2 = p2.arcana.trim();

    let targetArcana, targetLevel;
    let primary = null;
    let fallback = null;

    // Mismo Arcano
    if (arcana1 === arcana2) {
      console.log("son del mismo Arcano: ", arcana1, arcana2);
      targetArcana = arcana1;
      targetLevel = Math.floor((actualLevel1 + actualLevel2) / 2);

      const candidates = compendium
        .filter(p => p.arcana?.trim() === targetArcana && p.level <= targetLevel && p.name !== p1.name && p.name !== p2.name)
        .sort((a, b) => a.level - b.level);

      if (candidates.length > 0) primary = candidates[0];
    }
    // Arcanos diferentes
    else {
      console.log("son arcanos diferentes", arcana1, arcana2);
      targetArcana = arcanaChart[arcana1]?.[arcana2] || arcanaChart[arcana2]?.[arcana1];

      console.log("Arcano resultante:", targetArcana);

      if (!targetArcana) return setError(`Combinación de Arcanos sin resultado registrado (${arcana1} + ${arcana2}).`);

      targetArcana = targetArcana.trim();
      targetLevel = Math.floor((actualLevel1 + actualLevel2) / 2) + 1;

      console.log("Nivel objetivo:", targetLevel);

      const allValidArcana = compendium.filter(p => p.arcana?.trim() === targetArcana && p.name !== p1.name && p.name !== p2.name);
      const candidatesAbove = allValidArcana.filter(p => p.level >= targetLevel).sort((a, b) => a.level - b.level);

      console.log("Resultados por arcano: ", allValidArcana);
      console.log("Candidatos por encima del nivel:", candidatesAbove);

      if (candidatesAbove.length > 0) {
        primary = candidatesAbove[0];

        if (primary.item) {
          const candidatesBelow = allValidArcana.filter(p => p.level < primary.level).sort((a, b) => b.level - a.level);
          if (candidatesBelow.length > 0) fallback = candidatesBelow[0];
        }
      } else {
        const candidateBelow = allValidArcana.sort((a, b) => b.level - a.level);
        if (candidateBelow.length > 0) primary = candidateBelow[0];
      }
    }

    if (primary) {
      setResult({ primary, fallback });
    } else {
      setResult(null);
      setError('No hay Personas en el compendio que cumplan el requisito de nivel.');
    }
  };

  const searchCombinations = (target) => {
    setTargetArcana(target);
    if (!target) {
      setFoundCombinations([]);
      return;
    }


    const combos = [];
    const seen = new Set();

    combos.push(`${target} + ${target}`);
    seen.add(`${target} + ${target}`);

    for (const arcana1 in arcanaChart) {
      for (const arcana2 in arcanaChart[arcana1]) {
        if (arcanaChart[arcana1][arcana2] === target) {
          const pair = [arcana1, arcana2].sort().join(' + ');
          if (!seen.has(pair)) {
            seen.add(pair);
            combos.push(pair);
          }
        }
      }
    }
    setFoundCombinations(combos);
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center text-primary fw-bold">Ultimate Velvet Room</h2>

      {/* SWITCH MODO DLC / BASE */}
      <div className="d-flex justify-content-center align-items-center mb-4">
        <div className="form-check form-switch fs-5">
          <input
            className="form-check-input shadow-none"
            type="checkbox"
            role="switch"
            id="dlcSwitch"
            checked={isDlcMode}
            onChange={handleModeSwitch}
            style={{ cursor: 'pointer' }}
          />
          <label
            className={`form-check-label fw-bold ms-2 ${isDlcMode ? 'text-warning' : 'text-info'}`}
            htmlFor="dlcSwitch"
            style={{ cursor: 'pointer' }}
          >
            {isDlcMode ? 'Episode Aegis' : 'Juego Base'}
          </label>
        </div>
      </div>

      <datalist id="persona-list">
        {compendium.map(p => (
          <option key={p.name} value={p.name}>Lvl {p.level} - {p.arcana}</option>
        ))}
      </datalist>

      {/* CALCULADORA DE PERSONAS */}
      <div key={isDlcMode ? 'dlc' : 'base'} className="row justify-content-center mt-4">
        <div className="col-md-8 p-4 shadow-lg rounded" style={{ backgroundColor: '#112240', border: '1px solid #0d6efd' }}>

          <div className="row align-items-center">
            {/* COLUMNA IZQUIERDA: Persona 1 */}
            <div className="col-sm-5 mb-3">
              <label className="form-label text-info fw-bold">Persona 1</label>
              <input
                type="text"
                className="form-control bg-dark text-white border-primary mb-2"
                list="persona-list"
                placeholder="Busca una Persona (ej: Orpheus)"
                onChange={(e) => handleSelect(e.target.value, setP1, setP1Level)}
              />
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-dark text-info border-primary">Nv Actual</span>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-primary text-center fw-bold"
                  value={p1Level}
                  onChange={(e) => setP1Level(e.target.value)}
                  min="1" max="99"
                />
              </div>
            </div>

            <div className="col-sm-2 text-center h3 text-primary mb-3">+</div>

            {/* COLUMNA DERECHA: Persona 2 */}
            <div className="col-sm-5 mb-3">
              <label className="form-label text-info fw-bold">Persona 2</label>
              <input
                type="text"
                className="form-control bg-dark text-white border-primary mb-2"
                list="persona-list"
                placeholder="Busca una Persona (ej: Pixie)"
                onChange={(e) => handleSelect(e.target.value, setP2, setP2Level)}
              />
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-dark text-info border-primary">Nv Actual</span>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-primary text-center fw-bold"
                  value={p2Level}
                  onChange={(e) => setP2Level(e.target.value)}
                  min="1" max="99"
                />
              </div>
            </div>
          </div>

          <button className={`btn w-100 mt-4 fw-bold fs-5 ${isDlcMode ? 'btn-warning text-dark' : 'btn-primary'}`} onClick={calculateFusion}>
            FUSIONAR
          </button>
        </div>
      </div>

      {/* RESULTADO Y ERRORES */}
      <div className="row justify-content-center mt-4 text-center">
        <div className="col-md-6">
          {error && (
            <div className="p-3 border border-danger rounded text-danger shadow" style={{ backgroundColor: '#112240' }}>
              {error}
            </div>
          )}

          {result && !error && (
            <div className="p-4 border border-success rounded shadow" style={{ backgroundColor: '#112240' }}>

              <div className={result.primary.special ? "text-warning" : "text-success"}>
                <h4 className="fw-bold text-center">{result.primary.name}</h4>
                <p className="mb-0 fs-5 text-light text-center">Nivel Base: {result.primary.level} | {result.primary.arcana}</p>
                {result.primary.special && <p className="text-center small mt-1">Requiere una Fusión Especial (Receta Fija)</p>}

              </div>

              {result.fallback && result.primary.item && (
                <div className="mt-3 p-3 rounded bg-dark border border-warning text-warning" style={{ fontSize: '0.9rem' }}>
                  <strong> Bloqueo de DLC / Objeto Clave:</strong><br />
                  El resultado ideal es <strong>{result.primary.name}</strong>, pero requiere el objeto <em>"{result.primary.item}"</em>.<br /><br />
                  Si estas jugando el Episodio Aigis y aun no tienes ese item, el juego aplicará la regla de retroceso y te dará a:<br />
                  <div className="text-center mt-2">
                    <span className="fs-5 text-white fw-bold"> {result.fallback.name} (Nv. {result.fallback.level})</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODULO DE BUSQUEDA INVERSA */}
      <div className="row justify-content-center mt-5 mb-5">

        <div className="col-md-8 p-4 shadow-lg rounded" style={{ backgroundColor: '#112240', border: '1px solid #0d6efd' }}>

          <h4 className="text-info text-center fw-bold mb-4">Busqueda por Arcano Objetivo</h4>

          <div className="input-group input-group-lg mb-4 shadow-sm">
            <span className="input-group-text bg-dark text-info border-primary fw-bold">
              Arcano Objetivo
            </span>

            <select
              className="form-select bg-dark text-white border-primary"
              value={targetArcana}
              onChange={(e) => searchCombinations(e.target.value)}
              style={{ cursor: 'pointer' }}
            >
              <option value="" className="text-secondary">Selecciona un Arcano...</option>
              {Object.keys(arcanaChart).sort().map(arc => (
                <option key={arc} value={arc}>
                  {arc}
                </option>
              ))}
            </select>
          </div>

          {/* LISTA DE COMBINACIONES */}
          {foundCombinations.length > 0 && (
            <div className="row mt-2">
              {foundCombinations.map((combo, index) => (
                <div key={index} className="col-sm-6 col-md-4 mb-3">
                  <div
                    className="p-2 border border-primary rounded text-center text-info shadow-sm fw-bold"
                    style={{ backgroundColor: '#0a192f', fontSize: '0.9rem' }}
                  >
                    {combo}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;