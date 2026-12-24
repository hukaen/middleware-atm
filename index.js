import express from "express";

const app = express();
app.use(express.json());

const cards = [
  {
    number: "1001",
    pin: "1234",
    owner: "Бат",
    balance: 50000,
    failedTryCount: 0,
  },
  {
    number: "1002",
    pin: "5678",
    owner: "Сараа",
    balance: 200000,
    failedTryCount: 0,
  },
  {
    number: "1003",
    pin: "0000",
    owner: "Номин",
    balance: 0,
    failedTryCount: 0,
  },
];

const logger = (req, res, next) => {
  console.log(req.method, req.url);
  next();
};

app.use(logger);

const checkCard = (req, res, next) => {
  const { number } = req.body;
  console.log(number);

  if (!number) {
    return res.status(400).json({ errorMessage: "Картаа үзүүл" });
  }

  const found = cards.find((card) => card.number === number);

  if (!found) {
    return res.status(401).json({ errorMessage: "Карт олдсонгүй" });
  }

  req.card = found;

  next();
};

const checkPin = (req, res, next) => {
  const { pin } = req.body;

  if (!pin) {
    return res.status(400).json({ errorMessage: "Пин кодоо оруул" });
  }

  if (req.card.failedTryCount >= 3) {
    return res.status(403).json({ errorMessage: "Карт түгжигдлээ" });
  }

  if (req.card.pin !== pin) {
    req.card.failedTryCount += 1;
    console.log("failedTryCount", req.card.failedTryCount);
    return res.status(401).json({ errorMessage: "Пин код буруу байна" });
  }

  req.card.failedTryCount = 0;

  next();
};

const checkBalance = (req, res, next) => {
  const { amount } = req.body;

  if (!amount) {
    return res
      .status(400)
      .json({ errorMessage: "Мөнгөн дүн оруулаагүй байна" });
  }

  if (Number(req.card.balance) < amount) {
    return res.status(400).json({ errorMessage: "Үлдэгдэл хүрэлцэхгүй байна" });
  }

  next();
};

const checkAmount = (req, res, next) => {
  const amount = Number(req.body.amount);

  if (!amount) {
    return res
      .status(400)
      .json({ errorMessage: "Мөнгөн дүн оруулаагүй байна" });
  }

  if (amount <= 0) {
    return res.status(400).json({ errorMessage: "Мөнгөн дүн буруу байна" });
  }

  next();
};

app.post("/balance", checkCard, checkPin, (req, res) => {
  console.log("failedTryCount", req.card.failedTryCount);
  return res.status(200).json({
    owner: req.card.owner,
    balance: req.card.balance,
  });
});

app.post(
  "/withdraw",
  checkCard,
  checkPin,
  checkAmount,
  checkBalance,

  (req, res) => {
    const amount = Number(req.body.amount);
    req.card.balance -= amount;

    return res.status(200).json({
      balance: req.card.balance,
    });
  },
);

app.post("/deposit", checkCard, checkPin, checkAmount, (req, res) => {
  const amount = Number(req.body.amount);
  req.card.balance += amount;

  return res.status(200).json({
    balance: req.card.balance,
  });
});

app.get("/", (req, res) => {
  res.status(200).json({ message: "ATM ажиллаж байна" });
});

app.listen(4000);
