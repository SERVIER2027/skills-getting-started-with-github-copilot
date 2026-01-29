document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message and existing content
      activitiesList.innerHTML = "";
      
      // Clear dropdown options (except the first default option)
      while (activitySelect.options.length > 1) {
        activitySelect.remove(1);
      }

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;

        // Create basic activity info
        const activityTitle = document.createElement("h4");
        activityTitle.textContent = name;
        
        const activityDesc = document.createElement("p");
        activityDesc.textContent = details.description;
        
        const activitySchedule = document.createElement("p");
        const scheduleLabel = document.createElement("strong");
        scheduleLabel.textContent = "Schedule:";
        activitySchedule.appendChild(scheduleLabel);
        activitySchedule.appendChild(document.createTextNode(" " + details.schedule));
        
        const activityAvail = document.createElement("p");
        const availLabel = document.createElement("strong");
        availLabel.textContent = "Availability:";
        activityAvail.appendChild(availLabel);
        activityAvail.appendChild(document.createTextNode(" " + spotsLeft + " spots left"));
        
        activityCard.appendChild(activityTitle);
        activityCard.appendChild(activityDesc);
        activityCard.appendChild(activitySchedule);
        activityCard.appendChild(activityAvail);

        // Create participants section if there are participants
        if (details.participants.length > 0) {
          const participantsSection = document.createElement("div");
          participantsSection.className = "participants-section";
          
          const participantsLabel = document.createElement("p");
          const participantsStrong = document.createElement("strong");
          participantsStrong.textContent = "Participants:";
          participantsLabel.appendChild(participantsStrong);
          participantsSection.appendChild(participantsLabel);
          
          const participantsList = document.createElement("ul");
          participantsList.className = "participants-list";
          
          details.participants.forEach(email => {
            const listItem = document.createElement("li");
            
            const emailSpan = document.createElement("span");
            emailSpan.textContent = email;
            
            const cancelBtn = document.createElement("button");
            cancelBtn.className = "cancel-btn";
            cancelBtn.textContent = "Cancel Registration";
            cancelBtn.setAttribute("data-activity", name);
            cancelBtn.setAttribute("data-email", email);
            
            listItem.appendChild(emailSpan);
            listItem.appendChild(cancelBtn);
            participantsList.appendChild(listItem);
          });
          
          participantsSection.appendChild(participantsList);
          activityCard.appendChild(participantsSection);
        }

        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });

      // Add event listeners to all cancel buttons
      document.querySelectorAll('.cancel-btn').forEach(button => {
        button.addEventListener('click', handleCancelRegistration);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle cancel registration
  async function handleCancelRegistration(event) {
    const button = event.target;
    const activityName = button.getAttribute('data-activity');
    const email = button.getAttribute('data-email');

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activityName)}/cancel?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        messageDiv.classList.remove("hidden");

        // Refresh the activities list to reflect the change
        await fetchActivities();

        // Hide message after 5 seconds
        setTimeout(() => {
          messageDiv.classList.add("hidden");
        }, 5000);
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
        messageDiv.classList.remove("hidden");
      }
    } catch (error) {
      messageDiv.textContent = "Failed to cancel registration. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error cancelling registration:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();

        // Refresh the activities list to reflect the change
        await fetchActivities();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});
