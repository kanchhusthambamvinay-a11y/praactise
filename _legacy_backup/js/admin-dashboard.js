// Check authentication
async function checkAuth() {
    // Ensure supabase is initialized
    if (!supabase) {
        console.error("Supabase not initialized");
        return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        window.location.href = "admin.html";
    }
}
checkAuth();

// Logout
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        await supabase.auth.signOut();
        window.location.href = "admin.html";
    });
}

const guidesList = document.getElementById("guidesList");

// Fetch guides
async function fetchGuides() {
    if (!guidesList) return;

    guidesList.innerHTML = 'Loading...';
    try {
        const { data, error } = await supabase
            .from('practice_guides')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            guidesList.textContent = "Error: " + error.message;
            return;
        }

        if (!data || !data.length) {
            guidesList.textContent = "No guides found.";
            return;
        }

        guidesList.innerHTML = '';
        data.forEach(g => {
            const item = document.createElement('div');
            item.className = 'card';
            item.style.backgroundColor = '#f9f9f9';
            // Extract first image from markdown
            const imgMatch = g.content.match(/!\[.*?\]\((.*?)\)/);
            const imgTag = imgMatch ? `<img src="${imgMatch[1]}" style="max-height: 150px; width: auto; object-fit: cover; margin-top: 10px;">` : '';

            item.innerHTML = `
                <h3>${g.title}</h3>
                <p><small>${new Date(g.created_at).toLocaleString()}</small></p>
                ${imgTag}
                <div style="margin-top: 10px;">
                    <button onclick="deleteGuide(${g.id})" style="background-color: #dc3545; font-size: 0.8em;">Delete</button>
                </div>
            `;
            guidesList.appendChild(item);
        });
    } catch (err) {
        console.error("Error fetching guides:", err);
        guidesList.textContent = "An error occurred while loading guides.";
    }
}

// Image Upload Logic
const imageUpload = document.getElementById("imageUpload");
const uploadStatus = document.getElementById("uploadStatus");

async function uploadImage(file) {
    if (!file) return null;

    const fileName = `${Date.now()}_${file.name.replace(/\s/g, '_')}`;
    uploadStatus.textContent = "Uploading...";

    const { data, error } = await supabase.storage
        .from('practice-images')
        .upload(fileName, file);

    if (error) {
        console.error("Upload error:", error);
        uploadStatus.textContent = "Upload failed: " + error.message;

        let msg = "Upload failed: " + error.message;
        if (error.statusCode === "403" || error.error === "Unauthorized" || error.message.includes("policy")) {
            msg += "\n\nHINT: You need to set RLS policies for your STORAGE bucket 'practice-images'.\n1. Go to Storage > Policies.\n2. Create a policy to allow INSERT (upload) for authenticated users.\n3. Create a policy to allow SELECT (view) for public.";
        }
        alert(msg);
        return null;
    }

    uploadStatus.textContent = "Upload successful!";

    // Get Public URL
    const { data: { publicUrl } } = supabase.storage
        .from('practice-images')
        .getPublicUrl(fileName);

    return publicUrl;
}

// Add Guide
document.getElementById("addGuideBtn").addEventListener("click", async () => {
    try {
        const title = document.getElementById("guideTitle").value;
        let content = document.getElementById("guideContent").value;
        const file = imageUpload.files[0];

        if (!title) {
            alert("Please provide a title.");
            return;
        }

        // Handle Image Upload if selected
        if (file) {
            const imageUrl = await uploadImage(file);
            if (imageUrl) {
                // Append image markdown to content
                content += `\n\n![${title}](${imageUrl})`;
            } else {
                // If upload failed, stop (or ask user if they want to proceed without image)
                return;
            }
        }

        if (!content) {
            alert("Content is empty.");
            return;
        }

        const { error } = await supabase
            .from('practice_guides')
            .insert([{ title, content }]);

        if (error) {
            console.error("Supabase Error:", error);
            let msg = "Error adding guide: " + error.message;
            if (error.code === "42501" || error.message.includes("policy")) {
                msg += "\n\nHINT: Check your Supabase RLS policies. You likely need to enable INSERT permissions for authenticated users on the 'practice_guides' table.";
            }
            alert(msg);
        } else {
            alert("Guide published!");
            document.getElementById("guideTitle").value = "";
            document.getElementById("guideContent").value = "";
            imageUpload.value = ""; // Clear file input
            fetchGuides(); // Refresh list
        }
    } catch (err) {
        console.error("Error adding guide:", err);
        alert("Unexpected error occurred.");
    }
}); // End of addEventListener

// Delete Guide Global Function
window.deleteGuide = async (id) => {
    if (!confirm("Are you sure you want to delete this guide?")) return;

    try {
        const { error } = await supabase
            .from('practice_guides')
            .delete()
            .eq('id', id);

        if (error) {
            alert("Error deleting: " + error.message);
        } else {
            fetchGuides();
        }
    } catch (err) {
        console.error("Error deleting guide:", err);
        alert("Unexpected error occurred.");
    }
};

// Initial Load
if (guidesList) {
    fetchGuides();
}
