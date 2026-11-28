let game;
let selected = null;
let checkSquare = null;
let gameFinished = false;
let legalMoves = [];

const board = document.getElementById("board");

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

startGame();