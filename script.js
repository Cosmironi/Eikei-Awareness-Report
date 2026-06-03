// ==========================
// Register Form
// ==========================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const emailField =
            document.getElementById("emailInput");

        const messageBox =
            document.getElementById("registerMessage");

        const submitButton =
            registerForm.querySelector("button");

        const email =
            emailField.value.trim();

        if (!email) {

            messageBox.innerText =
                "Please enter an email address.";

            return;

        }

        submitButton.disabled = true;
        submitButton.innerText = "Subscribing...";

        try {

            const response = await fetch("/subscribe", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email
                })

            });

            const data =
                await response.json();

            messageBox.innerText =
                data.message;

            if (response.ok) {

                emailField.value = "";

            }

        }

        catch (error) {

            console.error(error);

            messageBox.innerText =
                "Unable to connect to the server.";

        }

        finally {

            submitButton.disabled = false;
            submitButton.innerText = "Subscribe";

        }

    });

}

// ==========================
// Anonymous Message Form
// ==========================

const messageForm = document.getElementById("messageForm");

if (messageForm) {

    messageForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageField =
            document.getElementById("messageInput");

        const statusBox =
            document.getElementById("messageStatus");

        const submitButton =
            messageForm.querySelector("button");

        const message =
            messageField.value.trim();

        if (!message) {

            statusBox.innerText =
                "Please enter a message.";

            return;

        }

        submitButton.disabled = true;
        submitButton.innerText = "Sending...";

        try {

            const response = await fetch("/send-message", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })

            });

            const data =
                await response.json();

            statusBox.innerText =
                data.message;

            if (response.ok) {

                messageField.value = "";

            }

        }

        catch (error) {

            console.error(error);

            statusBox.innerText =
                "Unable to connect to the server.";

        }

        finally {

            submitButton.disabled = false;
            submitButton.innerText = "Send";

        }

    });

}