import random
import time
import tkinter as tk


CHOICES = ["rock", "paper", "scissors"]
SHORTCUTS = {"r": "rock", "p": "paper", "s": "scissors"}
BEATS = {"rock": "scissors", "paper": "rock", "scissors": "paper"}

# Warm, editorial colour scheme
CREAM, CARD, INK, GREY, CLAY = "#F0EEE6", "#FAF9F5", "#141413", "#73726C", "#D97757"
GREEN, RED, AMBER = "#3F7D4E", "#B93A32", "#B7791F"
SERIF, SANS = "Georgia", "Helvetica"

WIN_LINES = [
    "Opponent is now crying in binary.",
    "Absolute legend. Tell your grandma.",
    "Opponent demands a recount!",
    "Your fingers deserve a trophy.",
]


def read_choice(text):
    """Turn 'R', ' paper ' etc. into a full word, or None if invalid."""
    text = text.strip().lower()
    text = SHORTCUTS.get(text, text)
    return text if text in CHOICES else None


class Game:
    def __init__(self, root):
        self.root = root
        self.running = False
        self.confetti = []
        root.title("Rock Paper Scissors")
        root.resizable(False, False)

        c = self.canvas = tk.Canvas(root, width=520, height=600, bg=CREAM,
                                    highlightthickness=0)
        c.pack()

        c.create_text(260, 45, text="Rock, Paper, Scissors", fill=INK,
                      font=(SERIF, 28))
        c.create_text(260, 80, text="A very serious game of skill.", fill=GREY,
                      font=(SERIF, 13, "italic"))
        self.rounded(40, 110, 480, 390, 24, fill=CARD, outline="#DEDBD0")

        self.opponent = c.create_text(260, 155, text="Opponent: ???", fill=GREY,
                                      font=(SERIF, 24))
        self.word = c.create_text(260, 255, text="Ready?", fill=INK,
                                  font=(SERIF, 48))
        self.info = c.create_text(260, 345, text="Type rock, paper, scissors (or r, p, s)",
                                  fill=GREY, font=(SANS, 13), width=400, justify="center")

        self.entry = tk.Entry(root, font=(SERIF, 20), justify="center", width=14,
                              bg=CARD, fg=INK, insertbackground=INK, relief="flat",
                              disabledbackground="#E8E6DC",
                              highlightthickness=2, highlightbackground="#DEDBD0",
                              highlightcolor=CLAY, state="disabled")
        c.create_window(260, 440, window=self.entry, height=46)

        # Drawn on the canvas because some platforms ignore normal button colours.
        self.button = self.rounded(170, 495, 350, 547, 26, fill=CLAY, tags="button")
        self.button_text = c.create_text(260, 521, text="START", fill="white",
                                         font=(SANS, 15, "bold"), tags="button")
        c.tag_bind("button", "<Button-1>", lambda event: self.start())
        c.tag_bind("button", "<Enter>", lambda event: c.config(cursor="hand2"))
        c.tag_bind("button", "<Leave>", lambda event: c.config(cursor=""))

    def rounded(self, x1, y1, x2, y2, r, **options):
        points = [x1+r, y1, x2-r, y1, x2, y1, x2, y1+r, x2, y2-r, x2, y2,
                  x2-r, y2, x1+r, y2, x1, y2, x1, y2-r, x1, y1+r, x1, y1]
        return self.canvas.create_polygon(points, smooth=True, **options)

    def start(self):
        if self.running:
            return
        self.running = True
        c = self.canvas
        c.delete("confetti")
        self.confetti = []

        # Choose before the player types so the opponent cannot react to the answer.
        self.ai_choice = random.choice(CHOICES)

        c.itemconfig(self.opponent, text="Opponent: ???", fill=GREY)
        c.itemconfig(self.word, font=(SERIF, 48), fill=INK)
        c.itemconfig(self.info, text="Type your choice now!")
        c.itemconfig(self.button, fill="#C9C6BB")
        c.itemconfig(self.button_text, text="ROUND IN PROGRESS")
        self.entry.config(state="normal")
        self.entry.delete(0, tk.END)
        self.root.lift()
        self.entry.focus_force()
        self.start_time = time.monotonic()
        self.tick()

    def tick(self):
        if not self.running:
            return
        elapsed = time.monotonic() - self.start_time
        if elapsed >= 6:
            self.finish()
            return
        word = CHOICES[int(elapsed // 2)]
        self.canvas.itemconfig(self.word, text=word.title())
        self.root.after(50, self.tick)

    def finish(self):
        self.running = False
        player = read_choice(self.entry.get())
        self.entry.config(state="disabled")

        if player is None:
            result, colour = "Too slow!", RED
        elif player == self.ai_choice:
            result, colour = "It's a draw!", AMBER
        elif BEATS[player] == self.ai_choice:
            result, colour = "YOU WON!", GREEN
        else:
            result, colour = "You lost!", RED

        info = f"You chose: {player or 'nothing'}"
        if colour == GREEN:
            info += "\n" + random.choice(WIN_LINES)
            self.party()

        c = self.canvas
        c.itemconfig(self.opponent, text=f"Opponent: {self.ai_choice.title()}", fill=colour)
        c.itemconfig(self.word, text=result, font=(SERIF, 36), fill=colour)
        c.itemconfig(self.info, text=info)
        c.itemconfig(self.button, fill=CLAY)
        c.itemconfig(self.button_text, text="PLAY AGAIN")

    def party(self):
        """Rain confetti and silly faces."""
        colours = [CLAY, GREEN, "#6A9BCC", "#E3B341", "#C46686"]
        for i in range(120):
            x, y = random.randint(0, 520), random.randint(-600, 0)
            if i % 12 == 0:
                piece = self.canvas.create_text(
                    x, y, text=random.choice([r"\o/", "^_^", "WOW", "GG"]),
                    fill=random.choice(colours), font=(SANS, 18, "bold"), tags="confetti")
            else:
                piece = self.canvas.create_rectangle(
                    x, y, x + random.randint(5, 11), y + random.randint(8, 15),
                    fill=random.choice(colours), outline="", tags="confetti")
            self.confetti.append((piece, random.uniform(-1.5, 1.5), random.uniform(4, 9)))
        self.fall(self.confetti)

    def fall(self, pieces):
        # Stop if a new round has cleared this batch.
        if pieces is not self.confetti:
            return
        for piece, dx, dy in pieces:
            self.canvas.move(piece, dx, dy)
        bounds = self.canvas.bbox("confetti")
        if bounds and bounds[1] < 600:
            self.root.after(30, self.fall, pieces)
        else:
            self.canvas.delete("confetti")


if __name__ == "__main__":
    root = tk.Tk()
    Game(root)
    root.mainloop()
