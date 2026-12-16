import random
import time
import tkinter as tk

CHOICES = ["rock", "paper", "scissors"]
SHORTCUTS = {"r": "rock", "p": "paper", "s": "scissors"}
BEATS = {"rock": "scissors", "paper": "rock", "scissors": "paper"}


def read_choice(text):
    """Turn 'R', ' paper ' etc. into a full word, or None if invalid."""
    text = text.strip().lower()
    text = SHORTCUTS.get(text, text)
    return text if text in CHOICES else None


class Game:
    def __init__(self, root):
        self.root = root
        root.title("Rock Paper Scissors")
        root.geometry("420x340")

        self.ai_label = tk.Label(root, text="", font=("Arial", 22, "bold"))
        self.ai_label.pack(pady=15)

        self.word_label = tk.Label(root, text="Ready?", font=("Arial", 36, "bold"))
        self.word_label.pack(pady=10)

        self.info_label = tk.Label(root, text="Type rock, paper, scissors (or r, p, s)",
                                   font=("Arial", 12))
        self.info_label.pack(pady=5)

        self.entry = tk.Entry(root, font=("Arial", 18), justify="center",
                              state="disabled")
        self.entry.pack(pady=10)

        self.button = tk.Button(root, text="START", font=("Arial", 16, "bold"),
                                width=12, command=self.start)
        self.button.pack(pady=10)

    def start(self):
        # random.choice gives each option an equal 1 in 3 chance.
        # The AI picks before you type, so it can't cheat.
        self.ai_choice = random.choice(CHOICES)
        self.ai_label.config(text="AI: ???", fg="gray")
        self.info_label.config(text="Type your choice now!")
        self.button.config(state="disabled")
        self.entry.config(state="normal")
        self.entry.delete(0, tk.END)
        self.root.lift()
        self.entry.focus_force()
        self.start_time = time.monotonic()
        self.tick()

    def tick(self):
        elapsed = time.monotonic() - self.start_time
        if elapsed >= 6:
            self.finish()
            return
        # 0-2s = rock, 2-4s = paper, 4-6s = scissors
        word = CHOICES[int(elapsed // 2)]
        self.word_label.config(text=word.upper())
        self.root.after(50, self.tick)

    def finish(self):
        player = read_choice(self.entry.get())
        self.entry.config(state="disabled")
        self.button.config(state="normal", text="PLAY AGAIN")

        if player is None:
            result, colour = "No valid choice - you lose!", "red"
        elif player == self.ai_choice:
            result, colour = "It's a draw!", "orange"
        elif BEATS[player] == self.ai_choice:
            result, colour = "You won!", "green"
        else:
            result, colour = "You lost!", "red"

        self.ai_label.config(text=f"AI: {self.ai_choice.upper()}", fg=colour)
        self.word_label.config(text=result, font=("Arial", 22, "bold"))
        self.info_label.config(text=f"You chose: {player or 'nothing'}")
        self.button.config(command=self.restart)

    def restart(self):
        self.word_label.config(font=("Arial", 36, "bold"))
        self.start()


if __name__ == "__main__":
    root = tk.Tk()
    Game(root)
    root.mainloop()
    