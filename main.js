let game;
let selected = null;
let checkSquare = null;
let gameFinished = false;
let legalMoves = [];

const board = document.getElementById("board");
const SAVED_GAMES_KEY = "chessBattleSavedGames";

let whiteWins = 0;
let blackWins = 0;

const moveHistory = [];

const icons = {
    p:"♟", r:"♜", n:"♞",
    b:"♝", q:"♛", k:"♚",

    P:"♙", R:"♖", N:"♘",
    B:"♗", Q:"♕", K:"♔"
};

const capturedWhite = [];
const capturedBlack = [];

const pieceOrder = {
    "♙":1,"♟":1,
    "♘":2,"♞":2,
    "♗":3,"♝":3,
    "♖":4,"♜":4,
    "♕":5,"♛":5
};

const pieceValues = {
    "♙":1,"♟":1,
    "♘":3,"♞":3,
    "♗":3,"♝":3,
    "♖":5,"♜":5,
    "♕":9,"♛":9
};

function startGame(){

    game = new Chess();

    selected = null;
    checkSquare = null;
    gameFinished = false;

    moveHistory.length = 0;

    capturedWhite.length = 0;
    capturedBlack.length = 0;

    document.getElementById(
    "gameOver"
    ).innerHTML = "";

    updateCapturedPieces();

    drawBoard();
    updateStatus();
}

function updateStatus(){

    if(!game) return;

    const currentPlayer =
    game.turn()==="w"
    ? document.getElementById("player1").value || "White"
    : document.getElementById("player2").value || "Black";

    document.getElementById("status")
    .innerText =
    currentPlayer + "'s Turn";
}

function drawBoard(){

    board.innerHTML = "";

    for(let row=7;row>=0;row--){

        for(let col=0;col<8;col++){

            const squareName =
            "abcdefgh"[col] + (row+1);

            const square =
            document.createElement("div");

            square.className =
            "square " +
            ((row+col)%2===0
            ? "white"
            : "black");

            if(squareName===selected){
                square.classList.add(
                "selected");
            }

            if(squareName===checkSquare){
                square.classList.add(
                "check");
            }

            const piece =
            game.get(squareName);

            if(piece){

                const key =
                piece.color==="w"
                ? piece.type.toUpperCase()
                : piece.type;

                square.textContent =
                icons[key];
                square.classList.add(
                piece.color==="w"
                ? "piece-white"
                : "piece-black"
                );
            }

            square.onclick =
            ()=>squareClick(squareName);

            board.appendChild(square);
        }
    }
}

function squareClick(square){

    if(gameFinished) return;

    if(selected===null){

        const piece =
        game.get(square);

        if(
            piece &&
            piece.color===game.turn()
        ){
            selected=square;
            drawBoard();
        }

        return;
    }

    const move = game.move({
        from:selected,
        to:square,
        promotion:"q"
    });

    selected = null;

    if(move){

        moveHistory.push(move);

        processCapture(move);

        findCheckedKing();

        drawBoard();

        updateStatus();

        if(game.in_checkmate()){

    console.log("CHECKMATE DETECTED");

    gameFinished = true;

    let winner;

    if(move.color==="w"){

        whiteWins++;

        document.getElementById(
        "score1"
        ).textContent =
        whiteWins;

        winner =
        document.getElementById(
        "player1"
        ).value || "White";

    }else{

        blackWins++;

        document.getElementById(
        "score2"
        ).textContent =
        blackWins;

        winner =
        document.getElementById(
        "player2"
        ).value || "Black";
    }

    document.getElementById(
    "gameOver"
    ).innerHTML =

    "CHECKMATE<br>" +
    winner +
    " WINS!";
}

    }else{

        drawBoard();
    }
}

function processCapture(move){

    if(!move.captured) return;

    const capturedPiece =

    move.color==="w"
    ? icons[move.captured]
    : icons[
      move.captured.toUpperCase()
      ];

    if(move.color==="w"){

        capturedBlack.push(
        capturedPiece
        );

    }else{

        capturedWhite.push(
        capturedPiece
        );
    }

    updateCapturedPieces();
}

function updateCapturedPieces(){

    capturedWhite.sort(
    (a,b)=>
    pieceOrder[a]-pieceOrder[b]
    );

    capturedBlack.sort(
    (a,b)=>
    pieceOrder[a]-pieceOrder[b]
    );

    let whiteValue=0;
    let blackValue=0;

    capturedWhite.forEach(piece=>{

        whiteValue +=
        pieceValues[piece]||0;

    });

    capturedBlack.forEach(piece=>{

        blackValue +=
        pieceValues[piece]||0;

    });

    document.getElementById(
    "capturedWhite"
    ).innerHTML =

    "Captured White (+" +
    whiteValue +
    "): " +

    capturedWhite.join(" ");

    document.getElementById(
    "capturedBlack"
    ).innerHTML =

    "Captured Black (+" +
    blackValue +
    "): " +

    capturedBlack.join(" ");
}

function undoMove(){

    if(
        moveHistory.length===0
    ){
        return;
    }

    game.undo();

    moveHistory.pop();

    gameFinished = false;

    document.getElementById(
    "gameOver"
    ).innerHTML = "";

    findCheckedKing();

    drawBoard();

    updateStatus();
}

function saveGame(){

    if(!game) return;

    const white =
    document.getElementById("player1").value || "White";
    const black =
    document.getElementById("player2").value || "Black";
    let result = "In progress";

    if(game.in_checkmate()){
        result =
        (game.turn()==="w" ? black : white) + " wins";
    }else if(game.in_draw()){
        result = "Draw";
    }

    const savedGame = {
        white,
        black,
        result,
        pgn: game.pgn(),
        moves: game.history().join(" "),
        savedAt: new Date().toISOString()
    };

    try{
        const savedGames =
        JSON.parse(localStorage.getItem(SAVED_GAMES_KEY) || "[]");

        if(!Array.isArray(savedGames)){
            throw new Error("Saved game history has an invalid format.");
        }

        savedGames.unshift(savedGame);
        localStorage.setItem(
        SAVED_GAMES_KEY,
        JSON.stringify(savedGames)
        );
        renderSavedGames("Game saved to history.");
    }catch(error){
        document.getElementById("historyMessage").textContent =
        "Could not save game: " + error.message;
    }
}

function renderSavedGames(message){

    const historyList =
    document.getElementById("historyList");
    const historyMessage =
    document.getElementById("historyMessage");

    historyList.innerHTML = "";

    try{
        const savedGames =
        JSON.parse(localStorage.getItem(SAVED_GAMES_KEY) || "[]");

        if(!Array.isArray(savedGames)){
            throw new Error("Saved game history has an invalid format.");
        }

        savedGames.forEach((savedGame,index)=>{
            const item = document.createElement("li");
            const actions = document.createElement("div");
            const openButton = document.createElement("button");
            const deleteButton = document.createElement("button");
            const title = document.createElement("strong");
            const details = document.createElement("span");
            const moves = document.createElement("span");

            item.className = "historyEntry";
            actions.className = "historyActions";
            openButton.type = "button";
            openButton.className = "historyOpen";
            openButton.onclick = ()=>loadSavedGame(index);
            deleteButton.type = "button";
            deleteButton.className = "historyDelete";
            deleteButton.textContent = "Delete";
            deleteButton.setAttribute(
            "aria-label",
            "Delete saved game: " +
            savedGame.white + " vs " + savedGame.black
            );
            deleteButton.onclick = ()=>deleteSavedGame(index);

            title.textContent =
            savedGame.white + " vs " + savedGame.black;
            details.textContent =
            new Date(savedGame.savedAt).toLocaleString() +
            " - " + savedGame.result;
            moves.textContent =
            "Moves: " + (savedGame.moves || "No moves yet");

            openButton.appendChild(title);
            openButton.appendChild(details);
            openButton.appendChild(moves);
            actions.appendChild(openButton);
            actions.appendChild(deleteButton);
            item.appendChild(actions);
            historyList.appendChild(item);
        });

        historyMessage.textContent =
        message ||
        (savedGames.length
        ? "Saved games: " + savedGames.length
        : "No saved games yet.");
    }catch(error){
        historyMessage.textContent =
        "Could not load saved games: " + error.message;
    }
}

function deleteSavedGame(index){

    try{
        const savedGames =
        JSON.parse(localStorage.getItem(SAVED_GAMES_KEY) || "[]");

        if(!Array.isArray(savedGames) || !savedGames[index]){
            throw new Error("Saved game was not found.");
        }

        savedGames.splice(index,1);
        localStorage.setItem(
        SAVED_GAMES_KEY,
        JSON.stringify(savedGames)
        );
        renderSavedGames("Saved game deleted.");
    }catch(error){
        document.getElementById("historyMessage").textContent =
        "Could not delete saved game: " + error.message;
    }
}

function loadSavedGame(index){

    try{
        const savedGames =
        JSON.parse(localStorage.getItem(SAVED_GAMES_KEY) || "[]");

        if(!Array.isArray(savedGames) || !savedGames[index]){
            throw new Error("Saved game was not found.");
        }

        const savedGame = savedGames[index];
        const loadedGame = new Chess();

        if(savedGame.pgn){
            if(!loadedGame.load_pgn(savedGame.pgn)){
                throw new Error("Saved game moves could not be loaded.");
            }
        }else if(savedGame.moves){
            savedGame.moves.split(/\s+/).forEach(san=>{
                if(!loadedGame.move(san)){
                    throw new Error("Saved game moves could not be loaded.");
                }
            });
        }

        game = loadedGame;
        document.getElementById("player1").value =
        savedGame.white || "White";
        document.getElementById("player2").value =
        savedGame.black || "Black";

        moveHistory.length = 0;
        capturedWhite.length = 0;
        capturedBlack.length = 0;
        updateCapturedPieces();

        const moves = game.history({verbose:true});
        moves.forEach(move=>{
            moveHistory.push(move);
            processCapture(move);
        });

        gameFinished = game.game_over();
        document.getElementById("gameOver").textContent =
        game.in_checkmate()
        ? (game.turn()==="w"
            ? savedGame.black
            : savedGame.white) + " WINS!"
        : "";

        selected = null;
        findCheckedKing();
        drawBoard();
        updateStatus();
        renderSavedGames("Saved game opened.");
    }catch(error){
        document.getElementById("historyMessage").textContent =
        "Could not open saved game: " + error.message;
    }
}

function findCheckedKing(){

    checkSquare = null;

 
    if(!game.in_check()) return;

    const boardState =
    game.board();

    for(let r=0;r<8;r++){

        for(let c=0;c<8;c++){

            const piece =
            boardState[r][c];

            if(
                piece &&
                piece.type==="k" &&
                piece.color===
                game.turn()
            ){

                checkSquare =
                "abcdefgh"[c]
                +(8-r);

                return;
            }
        }
    }
}

renderSavedGames();
startGame();