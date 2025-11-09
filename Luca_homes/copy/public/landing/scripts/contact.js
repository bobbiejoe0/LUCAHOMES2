function submitForm(event) {
  event.preventDefault(); // Prevent the default form submission

  const form = document.getElementById('contactForm');
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });

  fetch('https://lucacify.onrender.com/home/create-contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // 'Authorization': 'Bearer <API_KEY>'
    },
    body: JSON.stringify(data)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to submit');
      }
      return response.json();
    })
    .then(data => {
      alert('Submitted successfully');
      form.reset(); // Reset the form
    })
    .catch(error => {
      alert('Failed to submit');
      console.error(error);
    });
}

function deactivateAccount(event) {
  event.preventDefault(); // Prevent the default form submission

  const form = document.getElementById('deactivateForm');
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });

  fetch('https://lucacify.onrender.com/user/deactivate-account', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to deactivate');
      }
      return response.json();
    })
    .then(data => {
      alert('Deactivated successfully');
      form.reset(); // Reset the form
    })
    .catch(error => {
      alert('Failed to deactivate');
      console.error(error);
    });
}