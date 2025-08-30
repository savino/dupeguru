class DummyView:
    def __init__(self):
        self._defaults = {}

    def get_default(self, key):
        return self._defaults.get(key)

    def set_default(self, key, value):
        self._defaults[key] = value

    def show_message(self, msg):
        print(f"Message: {msg}")

    def ask_yes_no(self, prompt):
        print(f"Prompt: {prompt}")
        return True  # Assume "yes" for now

    def create_results_window(self):
        print("Creating results window.")

    def show_results_window(self):
        print("Showing results window.")

    def show_problem_dialog(self):
        print("Showing problem dialog.")

    def select_dest_folder(self, prompt):
        print(f"Select destination folder prompt: {prompt}")
        return "/tmp/dest_folder"  # Return a dummy path

    def select_dest_file(self, prompt, extension):
        print(f"Select destination file prompt: {prompt} (.{extension})")
        return f"/tmp/dest_file.{extension}"  # Return a dummy path
