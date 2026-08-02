export interface SheetsExportResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

const getCompetency = (plays: number): string => {
  if (plays >= 5) return 'Distinguished Master (A+)';
  if (plays >= 3) return 'Proficient Scholar (B)';
  if (plays >= 1) return 'Active Apprentice (C)';
  return 'Novice Trainee (C-)';
};

/**
 * Creates a new, multi-tab Google Sheet for the student portfolio.
 */
export async function createPortfolioSpreadsheet(
  accessToken: string,
  studentName: string
): Promise<string> {
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: `MRIPS CODEX Lab Portfolio - ${studentName}`,
      },
      sheets: [
        {
          properties: {
            title: 'Academic Summary',
            gridProperties: {
              rowCount: 20,
              columnCount: 5,
            },
          },
        },
        {
          properties: {
            title: 'Laboratory Progress',
            gridProperties: {
              rowCount: 30,
              columnCount: 6,
            },
          },
        },
        {
          properties: {
            title: 'Daily Missions Log',
            gridProperties: {
              rowCount: 20,
              columnCount: 5,
            },
          },
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to create spreadsheet: ${errText}`);
  }

  const data = await response.json();
  return data.spreadsheetId;
}

/**
 * Populates student portfolio data into the created spreadsheet.
 */
export async function populatePortfolioData(
  accessToken: string,
  spreadsheetId: string,
  profile: any,
  missions: any[]
): Promise<void> {
  const todayStr = new Date().toLocaleDateString(undefined, {
    dateStyle: 'long',
  });

  const body = {
    valueInputOption: 'USER_ENTERED',
    data: [
      {
        range: "'Academic Summary'!A1:B12",
        values: [
          ['MRIPS CODEX Academic Portfolio Summary', ''],
          ['Exported On', todayStr],
          ['', ''],
          ['Student Name', profile.name],
          ['Email Address', profile.email],
          ['College / University', profile.collegeName || (profile.college?.collegeName) || 'NIPER Hyderabad'],
          ['Student ID', profile.studentId || (profile.college?.studentId) || 'N/A'],
          ['Academic Program', `${profile.course || (profile.college?.course) || 'Pharm.D'} (Year ${profile.year || (profile.college?.year) || 3})`],
          ['Specialization', profile.specialization || (profile.college?.specialization) || 'AI in Drug Discovery'],
          ['Academic Level', `Level ${profile.level || 1}`],
          ['Total XP Earned', `${profile.totalXp || 0} XP`],
          ['Daily Login Streak', `${profile.dailyStreak || 0} Days`],
        ],
      },
      {
        range: "'Laboratory Progress'!A1:D8",
        values: [
          ['Active Laboratory Activity', 'Times Completed / Played', 'Competency Status', 'Base XP Reward'],
          ['Compound Assembly GNN Builder', profile.gamesPlayed?.compoundBuilder || 0, getCompetency(profile.gamesPlayed?.compoundBuilder || 0), '500 XP'],
          ['SMILES Syntax Sprint Solver', profile.gamesPlayed?.syntaxSprint || 0, getCompetency(profile.gamesPlayed?.syntaxSprint || 0), '300 XP'],
          ['Biological Logic Gate Circuit', profile.gamesPlayed?.logicGates || 0, getCompetency(profile.gamesPlayed?.logicGates || 0), '400 XP'],
          ['Pharmacodynamics Core Quiz', profile.gamesPlayed?.quiz || 0, getCompetency(profile.gamesPlayed?.quiz || 0), '200 XP'],
          ['Deep Neural Kinase Classifier', profile.gamesPlayed?.drugDiscovery || 0, getCompetency(profile.gamesPlayed?.drugDiscovery || 0), '600 XP'],
          ['Clinical PK/PD Dose Formulation', profile.gamesPlayed?.pkSim || 0, getCompetency(profile.gamesPlayed?.pkSim || 0), '500 XP'],
        ],
      },
      {
        range: "'Daily Missions Log'!A1:C5",
        values: [
          ['Daily Mission', 'XP Reward', 'Status'],
          ...missions.map((m) => [
            m.description,
            `${m.xpBonus} XP`,
            m.completed ? 'COMPLETED' : `${m.current} / ${m.target}`,
          ]),
        ],
      },
    ],
  };

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to populate spreadsheet: ${errText}`);
  }

  // Optional: Apply formatting using batchUpdate to make headers bold and colorful
  try {
    await applySpreadsheetFormatting(accessToken, spreadsheetId);
  } catch (fmtError) {
    console.error('Failed to apply formatting styles to Google Sheets:', fmtError);
  }
}

/**
 * Formats spreadsheet tabs to have professional styles.
 */
async function applySpreadsheetFormatting(
  accessToken: string,
  spreadsheetId: string
): Promise<void> {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/metadata`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!response.ok) return;
  const metadata = await response.json();
  const sheets = metadata.sheets || [];

  const requests: any[] = [];

  // Loop through all sheets and style their first row (header row)
  sheets.forEach((sheet: any) => {
    const sheetId = sheet.properties.sheetId;
    const sheetTitle = sheet.properties.title;

    if (sheetTitle === 'Academic Summary') {
      // Style title cell
      requests.push({
        repeatCell: {
          range: {
            sheetId: sheetId,
            startRowIndex: 0,
            endRowIndex: 1,
            startColumnIndex: 0,
            endColumnIndex: 2,
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.08, green: 0.18, blue: 0.36 }, // Dark Blue
              textFormat: {
                foregroundColor: { red: 1, green: 1, blue: 1 },
                bold: true,
                fontSize: 12,
              },
              horizontalAlignment: 'CENTER',
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
        },
      });
      // Merge title cells
      requests.push({
        mergeCells: {
          range: {
            sheetId: sheetId,
            startRowIndex: 0,
            endRowIndex: 1,
            startColumnIndex: 0,
            endColumnIndex: 2,
          },
          mergeType: 'MERGE_ALL',
        },
      });
    } else {
      // General Header Styling for lists
      requests.push({
        repeatCell: {
          range: {
            sheetId: sheetId,
            startRowIndex: 0,
            endRowIndex: 1,
            startColumnIndex: 0,
            endColumnIndex: 4,
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: { red: 0.12, green: 0.53, blue: 0.35 }, // Greenish Teal
              textFormat: {
                foregroundColor: { red: 1, green: 1, blue: 1 },
                bold: true,
                fontSize: 10,
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat)',
        },
      });
    }

    // Auto fit column widths
    requests.push({
      autoResizeDimensions: {
        dimensions: {
          sheetId: sheetId,
          dimension: 'COLUMNS',
          startIndex: 0,
          endIndex: 4,
        },
      },
    });
  });

  if (requests.length > 0) {
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    });
  }
}

/**
 * Reads back spreadsheet values to verify sync status and show a summary in the UI.
 */
export async function readPortfolioSummary(
  accessToken: string,
  spreadsheetId: string
): Promise<string[][]> {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'Academic Summary'!A1:B12`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to read spreadsheet data: ${errText}`);
  }

  const data = await response.json();
  return data.values || [];
}
