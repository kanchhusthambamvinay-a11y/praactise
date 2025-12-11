const list = document.getElementById('list');

async function loadGuides() {
    if (!supabase) {
        list.textContent = 'Error: Supabase client not initialized.';
        return;
    }

    try {
        const { data, error } = await supabase.from('practice_guides').select('*').order('created_at', { ascending: false });

        if (error) {
            list.textContent = 'Error loading guides: ' + error.message;
            console.error(error);
            return;
        }

        if (!data || !data.length) {
            list.textContent = 'No guides yet.';
            return;
        }

        list.innerHTML = '';
        data.forEach(g => {
            const card = document.createElement('div');
            card.className = 'card';

            // Safe title rendering
            const title = document.createElement('h2');
            title.textContent = g.title;

            const contentDiv = document.createElement('div');
            // Render markdown if 'marked' library is available, otherwise simple text
            if (typeof marked !== 'undefined') {
                contentDiv.innerHTML = marked.parse(g.content);
            } else {
                // Basic fallback: just replace newlines
                contentDiv.innerHTML = g.content.replace(/\n/g, '<br/>');
            }

            const date = document.createElement('small');
            date.textContent = new Date(g.created_at).toLocaleString();
            date.style.color = '#666';

            card.appendChild(title);
            card.appendChild(date);
            card.appendChild(document.createElement('hr'));
            card.appendChild(contentDiv);

            list.appendChild(card);
        });

    } catch (err) {
        console.error("Unexpected error:", err);
        list.textContent = 'An unexpected error occurred while loading guides.';
    }
}

loadGuides();
