// Simulação de Filas e Pilhas em JavaScript
// Inclui:
// - Queue: fila genérica
// - Stack: pilha genérica
// - PrintQueue: simula uma fila de impressão (impressora que imprime páginas)
// - ServerRequestQueue: simula tratamento de requisições com limite de concorrência
// - NavigationStack: simula navegação de páginas (back / forward simplificado)
// - UndoStack: simula funcionalidade de desfazer (Ctrl+Z) com ações "do" e "undo"

/* -------------------- Estruturas básicas -------------------- */
class Queue {
  constructor() {
    this._data = [];
  }
  enqueue(item) {
    this._data.push(item);
  }
  dequeue() {
    return this._data.shift();
  }
  peek() {
    return this._data[0];
  }
  isEmpty() {
    return this._data.length === 0;
  }
  size() {
    return this._data.length;
  }
  clear() {
    this._data = [];
  }
}

class Stack {
  constructor() {
    this._data = [];
  }
  push(item) {
    this._data.push(item);
  }
  pop() {
    return this._data.pop();
  }
  peek() {
    return this._data[this._data.length - 1];
  }
  isEmpty() {
    return this._data.length === 0;
  }
  size() {
    return this._data.length;
  }
  clear() {
    this._data = [];
  }
}

/* -------------------- Simulação de fila de impressão -------------------- */
class PrintJob {
  constructor(id, pages) {
    this.id = id;
    this.pages = pages; // número de páginas
  }
}

class PrintQueue {
  constructor(pagesPerSecond = 1) {
    this.queue = new Queue();
    this.pagesPerSecond = pagesPerSecond;
    this.currentJob = null;
    this._processing = false;
    this.onJobStart = null; // callbacks opcionais
    this.onJobProgress = null;
    this.onJobFinish = null;
  }

  addJob(job) {
    this.queue.enqueue(job);
    this._startProcessing();
  }

  _startProcessing() {
    if (this._processing) return;
    this._processing = true;
    const loop = async () => {
      while (!this.queue.isEmpty()) {
        const job = this.queue.dequeue();
        this.currentJob = job;
        if (this.onJobStart) this.onJobStart(job);

        // Simular impressão de páginas uma a uma
        for (let p = 1; p <= job.pages; p++) {
          // espera tempo proporcional à velocidade
          await new Promise((res) => setTimeout(res, 1000 / this.pagesPerSecond));
          if (this.onJobProgress) this.onJobProgress(job, p, job.pages);
        }

        if (this.onJobFinish) this.onJobFinish(job);
        this.currentJob = null;
      }
      this._processing = false;
    };
    loop();
  }
}

/* -------------------- Simulação de fila de requisições de servidor -------------------- */
class ServerRequest {
  constructor(id, workMs) {
    this.id = id;
    this.workMs = workMs; // tempo de processamento em ms
  }
}

class ServerRequestQueue {
  constructor(concurrency = 2) {
    this.queue = new Queue();
    this.concurrency = concurrency;
    this.running = 0;
    this.onRequestStart = null;
    this.onRequestFinish = null;
  }

  enqueue(req) {
    this.queue.enqueue(req);
    this._tryStartNext();
  }

  _tryStartNext() {
    while (this.running < this.concurrency && !this.queue.isEmpty()) {
      const req = this.queue.dequeue();
      this.running++;
      if (this.onRequestStart) this.onRequestStart(req, this.running);

      // Simula trabalho assíncrono
      setTimeout(() => {
        if (this.onRequestFinish) this.onRequestFinish(req, this.running - 1);
        this.running--;
        this._tryStartNext();
      }, req.workMs);
    }
  }
}

/* -------------------- Simulação de navegação (pilha) -------------------- */
class NavigationStack {
  constructor() {
    this.backStack = new Stack();
    this.forwardStack = new Stack();
    this.current = null;
  }

  visit(page) {
    if (this.current !== null) {
      this.backStack.push(this.current);
      // visitar nova página limpa o forward
      this.forwardStack.clear();
    }
    this.current = page;
  }

  back() {
    if (this.backStack.isEmpty()) return null;
    this.forwardStack.push(this.current);
    this.current = this.backStack.pop();
    return this.current;
  }

  forward() {
    if (this.forwardStack.isEmpty()) return null;
    this.backStack.push(this.current);
    this.current = this.forwardStack.pop();
    return this.current;
  }
}

/* -------------------- Simulação de Undo (Ctrl+Z) com pilha -------------------- */
class UndoStack {
  constructor() {
    this.stack = new Stack();
    this.redoStack = new Stack();
  }

  do(action) {
    // action: { do: fn, undo: fn, description?: string }
    action.do();
    this.stack.push(action);
    this.redoStack.clear();
  }

  undo() {
    if (this.stack.isEmpty()) return;
    const action = this.stack.pop();
    action.undo();
    this.redoStack.push(action);
  }

  redo() {
    if (this.redoStack.isEmpty()) return;
    const action = this.redoStack.pop();
    action.do();
    this.stack.push(action);
  }
}

/* -------------------- Exemplo de uso / Demonstração -------------------- */
function demoPrintQueue() {
  console.log('--- Demo: Print Queue ---');
  const pq = new PrintQueue(2); // 2 páginas por segundo
  pq.onJobStart = (job) => console.log(`Iniciando job ${job.id} (${job.pages} páginas)`);
  pq.onJobProgress = (job, page, pages) => console.log(`Job ${job.id}: página ${page}/${pages}`);
  pq.onJobFinish = (job) => console.log(`Finalizado job ${job.id}`);

  pq.addJob(new PrintJob('A', 3));
  pq.addJob(new PrintJob('B', 5));
  pq.addJob(new PrintJob('C', 2));
}

function demoServerQueue() {
  console.log('\n--- Demo: Server Request Queue (concurrency 3) ---');
  const srv = new ServerRequestQueue(3);
  srv.onRequestStart = (req, running) => console.log(`Start req ${req.id} (work ${req.workMs}ms). Running: ${running}`);
  srv.onRequestFinish = (req) => console.log(`Finish req ${req.id}`);

  // Enfileirar 7 requisições com tempos variados
  for (let i = 1; i <= 7; i++) {
    srv.enqueue(new ServerRequest(i, 500 + Math.floor(Math.random() * 1500)));
  }
}

function demoNavigation() {
  console.log('\n--- Demo: Navigation Stack ---');
  const nav = new NavigationStack();
  nav.visit('home');
  nav.visit('about');
  nav.visit('products');
  console.log('Current:', nav.current);
  nav.back();
  console.log('After back, current:', nav.current);
  nav.back();
  console.log('After back, current:', nav.current);
  nav.forward();
  console.log('After forward, current:', nav.current);
}

function demoUndo() {
  console.log('\n--- Demo: Undo Stack ---');
  let text = '';
  const undo = new UndoStack();

  function insert(newText) {
    const prev = text;
    undo.do({
      do: () => { text = prev + newText; console.log('do ->', text); },
      undo: () => { text = prev; console.log('undo ->', text); },
      description: `insert '${newText}'`
    });
  }

  insert('Hello');
  insert(' world');
  undo.undo(); // deve remover ' world'
  undo.redo(); // reaplica ' world'
}

// Executar demos automaticamente (se estiver rodando no Node ou navegador)
if (typeof window === 'undefined') {
  // Node.js
  demoPrintQueue();
  demoServerQueue();
  demoNavigation();
  demoUndo();
} else {
  // navegador: mostrar instruções no console
  console.log('Abra o console para ver as demos. Use as funções demoPrintQueue(), demoServerQueue(), demoNavigation(), demoUndo()');
}

// Exportar para uso em módulos (opcional)
if (typeof module !== 'undefined') {
  module.exports = {
    Queue,
    Stack,
    PrintJob,
    PrintQueue,
    ServerRequest,
    ServerRequestQueue,
    NavigationStack,
    UndoStack,
  };
}
