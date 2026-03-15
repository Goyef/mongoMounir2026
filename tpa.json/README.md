# 📥 Import des données CSV

## 🎯 Procédure d'import

Afin d'obtenir le jeu de données correct, suivez les captures d'écran du dossier `screenshots/importCSV/` après avoir créé la collection `transactions`.

### Étapes d'import via MongoDB Compass

1. **Ouvrir MongoDB Compass**
2. **Se connecter** à `mongodb://localhost:27017`
3. **Sélectionner la base de données** `fraudshield_banking`
4. **Créer la collection** `transactions`
5. **Cliquer sur** `ADD DATA` → `Import JSON or CSV file`
6. **Sélectionner le fichier** CSV
7. **Configurer l'import :**
   - ✅ **Select Input File Type** : `CSV`
   - ✅ **Field delimiter** : `,` (virgule)
   - ✅ **First line as field names** : `Activé`
   - ✅ **Ignore empty strings** : `Désactivé`
8. **Cliquer sur** `Import`

---

## 📊 Réponses aux questions

### **Question 1.1.3**

**Nombre de documents importés :** `50 000`

**Types de données après import :**

| Champ | Type |
|-------|------|
| `_id` | ObjectId |
| `Transaction_ID` | Double |
| `Customer_ID` | Double |
| `Transaction_Amount (in Million)` | Double |
| `Transaction_Time` | String |
| `Transaction_Date` | Date |
| `Transaction_Type` | String |
| `Merchant_ID` | Double |
| `Merchant_Category` | String |
| `Transaction_Location` | String |
| `Customer_Home_Location` | String |
| `Distance_From_Home` | Double |
| `Device_ID` | Double |
| `IP_Address` | String |
| `Card_Type` | String |
| `Account_Balance (in Million)` | Double |
| `Daily_Transaction_Count` | Double |
| `Weekly_Transaction_Count` | Double |
| `Avg_Transaction_Amount (in Million)` | Double |
| `Max_Transaction_Last_24h (in Million)` | Double |
| `Is_International_Transaction` | String |
| `Is_New_Merchant` | String |
| `Failed_Transaction_Count` | Double |
| `Unusual_Time_Transaction` | String |
| `Previous_Fraud_Count` | Double |
| `Fraud_Label` | String |

⚠️ **Note :** Certains champs sont ambigus avec des formats pouvant ressembler à des dates sans `/`.

---

### **Question 2.1.3 - Top 10 clients par nombre de transactions**
```json
[
  { "_id": 15303, "numberOfTransactions": 6 },
  { "_id": 88220, "numberOfTransactions": 6 },
  { "_id": 43223, "numberOfTransactions": 6 },
  { "_id": 10985, "numberOfTransactions": 6 },
  { "_id": 11481, "numberOfTransactions": 5 },
  { "_id": 51780, "numberOfTransactions": 5 },
  { "_id": 53513, "numberOfTransactions": 5 },
  { "_id": 62526, "numberOfTransactions": 5 },
  { "_id": 19203, "numberOfTransactions": 5 },
  { "_id": 42633, "numberOfTransactions": 5 }
]
```

---

### **Question 2.2.1 - Transactions internationales**

- **Total :** `2 667` transactions
- **Frauduleuses :** `174`
- **Taux de fraude :** `6.51%`

---

### **Question 2.2.2 - Transactions nationales**

- **Total :** `24 885` transactions
- **Frauduleuses :** `1 530`
- **Taux de fraude :** `6.15%`

---

### **Question 4.1.1 - Performance sans index**
```javascript
executionTimeMillis: 55 ms
totalDocsExamined: 49 227
nReturned: 470
stage: 'COLLSCAN'
```

---

### **Question 4.1.2 - Comparaison après index**
```javascript
executionTimeMillis: 23 ms
```

Même nombre de documents examinés.

**Résultats par requête :**
- `nReturned: 740`
- `nReturned: 1 036`
- `nReturned: 240`

---

### **Question 4.2.1 - Performance avec index**
```javascript
executionTimeMillis: 2 ms
totalDocsExamined: 1 650
nReturned: 470
stage: 'IXSCAN'
```

---

### **Question 4.2.2 - Ordre optimal des champs**

**Ordre recommandé :** Égalité → Sort → Range

**Temps d'exécution après optimisation :** `9 ms`

---

### **Question 4.2.3 - Impact de l'ordre inversé**

- **Sans index :** `58 ms`
- **Avec index :** `4 ms`

✅ Même si les valeurs sont inversées, l'index fonctionne toujours.

---

### **Question 4.3.1 - Avantages des index partiels**

- ✅ Économise de l'espace disque
- ✅ Réduit l'utilisation des ressources
- ✅ Plus ciblé, donc plus rapide

---

### **Question 4.3.2 - Comportement avec champs manquants**

Les index partiels **ne prennent pas en compte** les documents où le champ est manquant.

---

### **Question 4.3.3 - Nettoyage des index**

**Critère :** Pas de doublons

**Méthode :**
- Utiliser la deuxième commande pour identifier les index avec `accesses: 0` ou très bas
- Supprimer les index inutilisés

---

### **Question 4.4.1 - Vérification covering index**

📸 **Voir screenshot**

✅ Valeur `totalDocsExamined` bien à `0`

---