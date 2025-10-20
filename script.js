// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
    // Elementos principais
    const inputsDiv = document.getElementById('inputs');
    const opcao = document.getElementById('opcao');
    const convSelect = document.getElementById('convensao');
    const resultado = document.getElementById('resultado');
    const btnCalcular = document.getElementById('calculFar');
    // Visualização triângulo
    const spanOposto = document.getElementById('valor-oposto');
    const spanAdjacente = document.getElementById('valor-adjacente');
    const spanAngulo = document.getElementById('valor-angulo');
    const spanHipotenusa = document.getElementById('valor-hipotenusa');

    // Formatação segura e utilitários
    function formatNum(n) {
        if (!Number.isFinite(n)) return '—';
        return n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }
    function parseVal(id) {
        const el = document.getElementById(id);
        if (!el || el.value === '') return NaN;
        return parseFloat(el.value);
    }
    function setResultado(msg, isError = false) {
        resultado.textContent = msg;
        resultado.style.color = isError ? '#ff8080' : '';
    }

    // Atualiza legendas dos lados conforme convenção
    function atualizarLegendasTriangulo() {
        if (convSelect.value === 'codigo') {
            spanOposto.textContent = 'Altura';
            spanAdjacente.textContent = 'Distância';
        } else {
            spanOposto.textContent = 'Distância';
            spanAdjacente.textContent = 'Altura';
        }
        spanAngulo.textContent = 'Ângulo';
        spanHipotenusa.textContent = 'Hipotenusa';
    }

    // Atualiza os valores nos lados do triângulo (exibe valores já digitados)
    function atualizarVisualizacao() {
        const anguloInput = document.getElementById('angulo');
        const alturaInput = document.getElementById('altura');
        const distanciaInput = document.getElementById('distancia');

        if (convSelect.value === 'codigo') {
            spanOposto.textContent = alturaInput && alturaInput.value ? formatNum(Number(alturaInput.value)) + ' m' : 'Altura';
            spanAdjacente.textContent = distanciaInput && distanciaInput.value ? formatNum(Number(distanciaInput.value)) + ' m' : 'Distância';
        } else {
            spanOposto.textContent = distanciaInput && distanciaInput.value ? formatNum(Number(distanciaInput.value)) + ' m' : 'Distância';
            spanAdjacente.textContent = alturaInput && alturaInput.value ? formatNum(Number(alturaInput.value)) + ' m' : 'Altura';
        }
        spanAngulo.textContent = anguloInput && anguloInput.value ? formatNum(Number(anguloInput.value)) + '°' : 'Ângulo';
        spanHipotenusa.textContent = 'Hipotenusa';
    }

    // Atualiza campos conforme o cálculo escolhido
    function atualizarCampos() {
        const tipo = opcao.value;
        let campos = '';

        if (tipo === 'altura') {
            campos = `
              <input type="number" id="angulo" placeholder="Ângulo (°)" step="any" inputmode="decimal" autofocus>
              <input type="number" id="distancia" placeholder="Distância (m)" step="any" inputmode="decimal">
            `;
        } else if (tipo === 'distancia') {
            campos = `
              <input type="number" id="angulo" placeholder="Ângulo (°)" step="any" inputmode="decimal" autofocus>
              <input type="number" id="altura" placeholder="Altura (m)" step="any" inputmode="decimal">
            `;
        } else if (tipo === 'angulo') {
            campos = `
              <input type="number" id="altura" placeholder="Altura (m)" step="any" inputmode="decimal" autofocus>
              <input type="number" id="distancia" placeholder="Distância (m)" step="any" inputmode="decimal">
            `;
        } else if (tipo === 'hipotenusa') {
            campos = `
              <input type="number" id="altura" placeholder="Altura (m)" step="any" inputmode="decimal" autofocus>
              <input type="number" id="distancia" placeholder="Distância (m)" step="any" inputmode="decimal">
            `;
        }

        inputsDiv.innerHTML = campos;
        setResultado('');
        atualizarLegendasTriangulo();
        atualizarVisualizacao();

        // Liga os novos inputs ao atualizarVisualizacao e ao Enter
        const novosInputs = inputsDiv.querySelectorAll('input');
        novosInputs.forEach(input => {
            input.addEventListener('input', atualizarVisualizacao);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') calcular();
            });
        });
    }

    // Cálculo principal com validações melhoradas
    function calcular() {
        const tipo = opcao.value;
        const conv = convSelect.value;
        const angulo = parseVal('angulo');
        const altura = parseVal('altura');
        const distancia = parseVal('distancia');

        // Validações básicas
        if ((tipo === 'altura' && (isNaN(angulo) || isNaN(distancia))) ||
            (tipo === 'distancia' && (isNaN(angulo) || isNaN(altura))) ||
            (tipo === 'angulo' && (isNaN(altura) || isNaN(distancia))) ||
            (tipo === 'hipotenusa' && (isNaN(altura) || isNaN(distancia)))) {
            setResultado('Preencha todos os campos corretamente!', true);
            atualizarVisualizacao();
            return;
        }

        // Evitar divisão por zero
        if (tipo === 'angulo' && distancia === 0) {
            setResultado('Distância não pode ser zero para calcular o ângulo.', true);
            return;
        }

        let res = NaN;
        if (tipo === 'altura') {
            // conv: 'codigo' => oposto = altura = tan(angulo) * distancia
            if (conv === 'codigo') {
                res = distancia * Math.tan(angulo * Math.PI / 180);
            } else {
                res = distancia / Math.tan(angulo * Math.PI / 180);
            }
            setResultado(`Altura = ${formatNum(res)} m`);
            spanOposto.textContent = formatNum(res) + ' m';
        } else if (tipo === 'distancia') {
            if (conv === 'codigo') {
                res = altura / Math.tan(angulo * Math.PI / 180);
            } else {
                res = altura * Math.tan(angulo * Math.PI / 180);
            }
            setResultado(`Distância = ${formatNum(res)} m`);
            spanAdjacente.textContent = formatNum(res) + ' m';
        } else if (tipo === 'angulo') {
            // atan(altura/distancia)
            res = Math.atan(altura / distancia) * (180 / Math.PI);
            setResultado(`Ângulo = ${formatNum(res)}°`);
            spanAngulo.textContent = formatNum(res) + '°';
        } else if (tipo === 'hipotenusa') {
            res = Math.hypot(altura, distancia);
            setResultado(`Hipotenusa = ${formatNum(res)} m`);
            spanHipotenusa.textContent = formatNum(res) + ' m';
        }

        atualizarVisualizacao();
    }

    // Eventos
    opcao.addEventListener('change', atualizarCampos);
    convSelect.addEventListener('change', () => {
        atualizarLegendasTriangulo();
        atualizarVisualizacao();
    });
    btnCalcular.addEventListener('click', calcular);

    // Inicializa
    atualizarCampos();
});
// ...existing code...