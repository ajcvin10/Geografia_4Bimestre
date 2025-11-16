// script.js

// Variável para armazenar todas as perguntas, carregadas do arquivo JSON
let allQuestions = [];
let questions = []; // Array que irá armazenar as perguntas embaralhadas para a rodada atual do quiz de Geografia
let currentQuestionIndex = 0;
let score = 0;

// Variáveis que serão inicializadas após o DOM carregar
let startScreen;
let quizScreen;
let resultScreen;
let questionCounterElement;
let scoreCounterElement;
let questionTextElement;
let questionImageElement;
let optionsContainer;
let feedbackArea;
let feedbackTextElement;
let nextButton;
let finalScoreElement;
let restartButton;
let feedbackGifElement;


// --- FUNÇÕES AUXILIARES ---

// Função para embaralhar um array (Fisher-Yates shuffle)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]]; // Troca os elementos de posição
  }
}

// --- FUNÇÕES PRINCIPAIS DO QUIZ ---

// Função assíncrona para carregar as perguntas do arquivo questions.json
async function fetchQuestions() {
    try {
        const response = await fetch('questions.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allQuestions = await response.json();
        console.log('Perguntas de Geografia carregadas com sucesso:', allQuestions);
        // `allQuestions` agora está populado. `startGame` usará essa variável.
    } catch (error) {
        console.error('Erro ao carregar as perguntas de Geografia:', error);
        // Alerta o usuário em caso de falha no carregamento
        alert('Ops! Não foi possível carregar as perguntas do quiz de Geografia. Por favor, tente recarregar a página.');
    }
}


function startGame() {
    // Embaralha todas as questões carregadas no início do jogo
    questions = [...allQuestions]; // Cria uma cópia para não alterar o array original
    shuffleArray(questions);

    startScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    currentQuestionIndex = 0;
    score = 0;
    scoreCounterElement.textContent = score; // Zera o contador de pontos ao reiniciar
    loadQuestion();
}

function loadQuestion() {
    // Esconde o GIF de feedback, o texto, o botão de próxima pergunta e a PRÓPRIA ÁREA DE FEEDBACK
    feedbackGifElement.classList.add('hidden');
    feedbackTextElement.classList.add('hidden');
    nextButton.classList.add('hidden');
    feedbackArea.classList.add('hidden'); // Esconde a área de feedback completa

    // Remove as classes de feedback da área de feedback para a próxima pergunta
    feedbackArea.classList.remove('correct-feedback', 'incorrect-feedback');

    // Limpa as opções anteriores
    optionsContainer.innerHTML = '';

    // Verifica se ainda há perguntas
    if (currentQuestionIndex < questions.length) {
        const currentQuestion = questions[currentQuestionIndex];
        questionTextElement.textContent = currentQuestion.pergunta;

        // Limpa e exibe a imagem da pergunta (se houver)
        if (currentQuestion.imagem) {
            questionImageElement.src = 'assets/images/' + currentQuestion.imagem;
            questionImageElement.classList.remove('hidden'); // Garante que o elemento IMG não esteja oculto
            questionImageElement.style.display = 'block'; // Exibe o elemento IMG
        } else {
            questionImageElement.classList.add('hidden');
            questionImageElement.src = ''; // Limpa o src da imagem
            questionImageElement.style.display = 'none'; // Esconde o elemento IMG se não houver imagem
        }

        // Embaralha as opções da pergunta atual
        const shuffledOptions = [...currentQuestion.opcoes]; // Cria uma cópia para embaralhar
        shuffleArray(shuffledOptions);

        // Cria os botões de opção
        shuffledOptions.forEach(opcao => {
            const button = document.createElement('button');
            button.textContent = opcao;
            button.classList.add('option-button');
            button.disabled = false; // Garante que o botão esteja habilitado
            button.addEventListener('click', () => selectOption(opcao));
            optionsContainer.appendChild(button);
        });

        updateQuestionCounter();
    } else {
        // Se todas as perguntas foram respondidas, mostra o resultado final
        showResult();
    }
}

function selectOption(selectedAnswer) {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = (selectedAnswer === currentQuestion.respostaCorreta);

    // Desabilita todos os botões após uma seleção
    Array.from(optionsContainer.children).forEach(button => {
        if (button.tagName === 'BUTTON') { // Garante que é um botão
            button.disabled = true; // Desabilita o botão
            if (button.textContent === selectedAnswer) {
                // Adiciona 'selected' ao botão clicado
                button.classList.add('selected');
            }
            if (button.textContent === currentQuestion.respostaCorreta) {
                // Adiciona 'correct' ao botão que contém a resposta correta
                button.classList.add('correct');
            }
        }
    });

    if (isCorrect) {
        score++;
        scoreCounterElement.textContent = score;
    }

    showFeedback(isCorrect);
}

function showFeedback(isCorrect) {
    const currentQuestion = questions[currentQuestionIndex];
    let feedbackMessage = isCorrect ? currentQuestion.feedbackCorreto : currentQuestion.feedbackIncorreto;
    let gifSrc = isCorrect ? 'assets/gifs/correct.gif' : 'assets/gifs/incorrect.gif';

    // Define a fonte do GIF e o torna visível
    feedbackGifElement.src = gifSrc;
    feedbackGifElement.classList.remove('hidden');

    // Exibe o texto de feedback, o botão de próxima pergunta e a PRÓPRIA ÁREA DE FEEDBACK
    feedbackArea.classList.remove('hidden');
    feedbackTextElement.textContent = feedbackMessage;
    feedbackTextElement.classList.remove('hidden'); // Certifica-se de que o texto de feedback é visível
    nextButton.classList.remove('hidden');

    // Adiciona a classe de estilo de feedback
    if (isCorrect) {
        feedbackArea.classList.add('correct-feedback');
        feedbackArea.classList.remove('incorrect-feedback'); // Remove a classe incorreta se estiver presente
    } else {
        feedbackArea.classList.add('incorrect-feedback');
        feedbackArea.classList.remove('correct-feedback'); // Remove a classe correta se estiver presente
    }
}

function nextQuestion() {
    currentQuestionIndex++;
    loadQuestion();
}

function showResult() {
    quizScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');
    finalScoreElement.textContent = score;
}

function restartQuiz() {
    resultScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    currentQuestionIndex = 0; // Reinicia o índice da questão
    score = 0; // Zera o score
    scoreCounterElement.textContent = score; // Zera o contador de pontos na tela
    // Garante que os elementos de feedback estejam ocultos ao reiniciar o quiz
    feedbackTextElement.classList.add('hidden');
    nextButton.classList.add('hidden');
    feedbackGifElement.classList.add('hidden');
    feedbackArea.classList.add('hidden');
    feedbackArea.classList.remove('correct-feedback', 'incorrect-feedback'); // Limpa classes de feedback
    // Chama fetchQuestions novamente para garantir que as perguntas estejam prontas se houver algum cache ou alteração
    fetchQuestions(); // Recarrega as perguntas para garantir a integridade.
}

function updateQuestionCounter() {
    questionCounterElement.textContent = `${currentQuestionIndex + 1}/${questions.length}`;
}

// O código dentro deste bloco só será executado DEPOIS que todo o HTML da página for carregado
document.addEventListener('DOMContentLoaded', async function() { // Adicionado 'async' para poder usar 'await'
    console.log("DOM content loaded. Initializing elements for Geography Quiz...");
    
    // Inicialize todas as referências aos elementos do DOM aqui
    startScreen = document.getElementById('start-screen');
    quizScreen = document.getElementById('quiz-screen');
    resultScreen = document.getElementById('result-screen');
    questionCounterElement = document.getElementById('question-counter');
    scoreCounterElement = document.getElementById('score-counter');
    questionTextElement = document.getElementById('question-text');
    questionImageElement = document.getElementById('question-image');
    optionsContainer = document.getElementById('options-container');
    feedbackArea = document.getElementById('feedback-area');
    feedbackTextElement = document.getElementById('feedback-text');
    nextButton = document.getElementById('next-button');
    finalScoreElement = document.getElementById('final-score');
    restartButton = document.getElementById('restart-button');
    feedbackGifElement = document.getElementById('feedback-gif');

    // Carrega as perguntas ANTES de configurar os event listeners ou iniciar o jogo,
    // para que a variável `allQuestions` esteja populada.
    await fetchQuestions(); // Espera as perguntas serem carregadas

    // Adicione os Event Listeners aqui
    document.getElementById('start-button').addEventListener('click', startGame);
    nextButton.addEventListener('click', nextQuestion);
    restartButton.addEventListener('click', restartQuiz);

    // Certifica-se de que a tela inicial é visível e as outras estão ocultas ao carregar
    startScreen.classList.remove('hidden');
    quizScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');

    console.log("Script.js do Quiz de Geografia carregado e perguntas prontas para iniciar!");
});